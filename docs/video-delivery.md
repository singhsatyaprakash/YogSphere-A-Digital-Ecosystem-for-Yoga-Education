# Video Delivery Architecture

This document explains how lesson videos are stored, secured, and streamed to students in the Hari Om Online LMS.

## Overview

Videos are **stored on a WordPress site** (used purely as a media host) and **streamed to students through a Next.js proxy route** that enforces authentication and enrollment. The real WordPress file URL is never sent to the browser — the only video URL a student ever sees is:

```
/api/video/<lessonId>
```

```
┌──────────────┐      src=/api/video/:lessonId      ┌──────────────────────┐
│   Browser    │ ─────────────────────────────────► │  Next.js API route   │
│  <video> tag │ ◄───────────────────────────────── │ app/api/video/[id]   │
└──────────────┘        proxied byte stream         └──────────┬───────────┘
                                                               │ 1. auth (NextAuth session)
                                                               │ 2. enrollment check (Purchase)
                                                               │ 3. resolve WP source URL
                                                               ▼
                                                    ┌──────────────────────┐
                                                    │  WordPress media     │
                                                    │  /wp-json/wp/v2/...  │
                                                    └──────────────────────┘
```

## Key Files

| File | Role |
| --- | --- |
| `app/api/video/[lessonId]/route.ts` | Enrollment-gated streaming proxy (the heart of delivery) |
| `lib/wordpress.ts` | WordPress REST client: list / get / upload / delete media, fetch video stream |
| `models/Course.ts` | Lesson schema stores `wpMediaId` + cached `videoUrl` |
| `lib/serializers.ts` | Strips video fields from all client-facing course data |
| `components/student/CoursePlayer.tsx` | Student player; points `<video>` at `/api/video/:lessonId` |
| `app/api/admin/wp-media/route.ts` | Admin-only API to browse/upload videos to WordPress |
| `components/admin/WpMediaPicker.tsx` | Admin UI for picking or uploading a lesson video |

## 1. Storage: WordPress as a Video Host

WordPress is not used as a CMS here — it is only a file store. All communication goes through its REST API (`/wp-json/wp/v2/media`) using an **Application Password over Basic auth**, configured via environment variables:

```
WP_BASE_URL=https://your-wordpress-site.com
WP_USERNAME=admin-user
WP_APP_PASSWORD=xxxx xxxx xxxx xxxx
```

`lib/wordpress.ts` exposes:

- `listMedia()` — paginated list of videos (`media_type=video`), with search.
- `getMedia(id)` — fetch a single attachment (used to resolve its `source_url`).
- `uploadMedia(file)` — streams an upload to WordPress (`duplex: "half"` so large files are not buffered in memory).
- `deleteMedia(id)` — removes an attachment.
- `fetchVideoStream(sourceUrl, rangeHeader)` — fetches the raw file, forwarding the HTTP `Range` header.

These credentials and functions are server-only (`import "server-only"`), so they can never leak into the client bundle.

## 2. Data Model: How a Lesson References Its Video

In `models/Course.ts`, each lesson stores two video fields:

```ts
wpMediaId: { type: Number },  // WordPress attachment id
videoUrl:  { type: String },  // cached source_url (optional)
```

- `wpMediaId` is the source of truth — the WordPress attachment id chosen by the admin.
- `videoUrl` is a cached copy of the attachment's `source_url`, saved to avoid a WordPress round-trip on every playback request.

## 3. Security: Video Fields Never Reach the Client

`lib/serializers.ts` is the single choke point that shapes course documents into client-safe JSON:

- **Public/student serialization** always strips `wpMediaId` and `videoUrl`. Lessons only expose a boolean `hasVideo`.
- **Admin serialization** (`serializeCourseAdmin`) re-attaches those fields, but that path is only used in admin routes protected by `requireAdmin()`.

Because of this, the WordPress URL (which would be an unauthenticated direct link) can never be scraped from any page payload.

## 4. Playback: The Streaming Proxy

The student player (`components/student/CoursePlayer.tsx`) renders:

```tsx
<video src={`/api/video/${current.id}`} controls controlsList="nodownload" />
```

Every request for that URL goes through `app/api/video/[lessonId]/route.ts`, which performs these steps in order:

1. **Validate** the lesson id is a valid Mongo ObjectId.
2. **Authenticate** — requires a NextAuth session (`401` otherwise).
3. **Locate the lesson** by searching courses for `modules.lessons._id` (`404` if not found).
4. **Authorize**:
   - Admins can watch anything.
   - Lessons marked `isFreePreview` are open to any signed-in user.
   - Otherwise the user must have a `Purchase` record with `status: "completed"` for the course (`403` otherwise).
5. **Resolve the source URL** — use the cached `lesson.videoUrl`; if absent, look it up live from WordPress via `getMedia(wpMediaId)`.
6. **Proxy the stream** — `fetchVideoStream()` fetches the file from WordPress, forwarding the browser's `Range` header, and the route pipes the response body straight back.

### Range requests (seeking)

The `<video>` element seeks by issuing `Range: bytes=...` requests. The proxy:

- Forwards the incoming `Range` header to WordPress.
- Passes back `content-type`, `content-length`, `content-range`, and `accept-ranges` headers plus the upstream status (`206 Partial Content` for ranged responses).
- Falls back to `accept-ranges: bytes` if the upstream did not include it.

This makes scrubbing/seeking work exactly as if the browser were talking to the file directly.

### Caching

The proxy sets `cache-control: private, no-store`, so no CDN or shared cache ever stores the protected stream. All WordPress API calls also use `cache: "no-store"`.

### Timeouts

The route sets `export const maxDuration = 300` (5 minutes, the platform's max function duration) since streaming a long video segment can outlive a default function timeout.

## 5. Admin Workflow: Attaching a Video to a Lesson

1. In the Course Builder, the admin opens the **WP Media Picker** (`components/admin/WpMediaPicker.tsx`).
2. The picker calls `GET /api/admin/wp-media` to browse existing WordPress videos (searchable, paginated), or `POST /api/admin/wp-media` with a `multipart/form-data` file to upload a new one. Both endpoints require an admin session and only accept `video/*` files on upload.
3. The chosen attachment's `wpMediaId` (and cached `videoUrl`) is saved onto the lesson via `PUT /api/admin/courses/[id]`, validated with Zod.

## 6. Progress Tracking (related behavior)

The player fires `POST /api/progress` when a lesson is selected or completes (`onEnded` auto-marks complete and advances to the next playable lesson). Progress is only recorded for owned courses — free-preview viewing does not create progress records.

## Failure Modes

| Situation | Response |
| --- | --- |
| Invalid lesson id | `400 Invalid lesson` |
| Not signed in | `401 Not authenticated` |
| Lesson/course not found | `404 Lesson not found` |
| Signed in but course not purchased (and not a free preview) | `403 You have not purchased this course` |
| Lesson has no `videoUrl` and no resolvable `wpMediaId` | `404 This lesson has no video yet` |
| WordPress unreachable or returns an error | `502 Video source unavailable` |

## Trade-offs & Notes

- **Bandwidth passes through the app server.** Every byte a student watches is proxied through the Next.js function, which is what makes gating possible but also means video bandwidth counts against hosting limits. For heavy traffic, a signed-URL or dedicated video CDN (e.g. Bunny Stream, Mux, Cloudflare Stream) would offload this.
- **`controlsList="nodownload"`** hides the browser download button but is a deterrent, not DRM — a determined user with a valid session can still capture the stream.
- **Site-wide client deterrents** (`components/ContentProtection.tsx`, mounted in `app/layout.tsx`) block the right-click context menu and common dev-tools/view-source/save shortcuts (F12, Ctrl/Cmd+Shift+I/J/C, Ctrl/Cmd+U, Ctrl/Cmd+S). Like `controlsList`, these are only friction — they can be bypassed via the browser menu, by disabling JavaScript, or with a proxy, and are **not** a substitute for the server-side gating above. Real protection still comes from the enrollment-checked proxy, never exposing the WordPress URL, and (for heavier needs) signed URLs / DRM via a dedicated video CDN.
- **Cached `videoUrl` can go stale** if the file is deleted or re-uploaded in WordPress; the proxy then returns `502` until the lesson is re-linked (there is no automatic fallback from a stale cached URL to a fresh `getMedia` lookup — the WP lookup only happens when `videoUrl` is empty).
