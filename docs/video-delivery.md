# Video Delivery Architecture

This document explains how lesson videos are stored, secured, and streamed to students in the Hari Om Online LMS.

## Overview

Videos are **stored in a private Amazon S3 bucket** (locked so only CloudFront can read it) and delivered to students as **short-lived CloudFront Signed URLs**. Our Next.js server never proxies the video bytes — it only verifies enrollment and hands back a signed URL that expires in ~1 hour. The only video URL our own pages reference is:

```
/api/video/<lessonId>
```

That route authorizes the viewer and then **302-redirects** the `<video>` element to a freshly signed CloudFront URL.

```
┌──────────────┐   src=/api/video/:lessonId    ┌──────────────────────┐
│   Browser    │ ─────────────────────────────►│  Next.js API route   │
│  <video> tag │                               │ app/api/video/[id]   │
│              │ ◄──── 302 → signed URL ─────── │                      │
└──────┬───────┘                               └──────────┬───────────┘
       │                                                  │ 1. auth (NextAuth session)
       │                                                  │ 2. enrollment check (Purchase)
       │  GET signed URL (Range supported)                │ 3. sign lesson.filePath (RSA-SHA1)
       ▼                                                  ▼
┌──────────────────────┐   verify signature +   ┌──────────────────────┐
│   CloudFront (CDN)    │ ◄──────────────────────│  Signing (private key)│
│  serves from origin   │      public key        └──────────────────────┘
└──────────┬───────────┘
           │ Origin Access Control (only CloudFront may read)
           ▼
┌──────────────────────┐
│  Private S3 bucket    │
│  <any folder>/*.mp4   │
└──────────────────────┘
```

## Key Files

| File | Role |
| --- | --- |
| `app/api/video/[lessonId]/route.ts` | Enrollment gate → 302 redirect to a signed CloudFront URL |
| `lib/cloudfront.ts` | Generates short-lived CloudFront signed URLs (`getSignedVideoUrl`) |
| `lib/s3.ts` | S3 client: presigned upload URLs, browse the bucket as a folder tree, delete |
| `models/Course.ts` | Lesson schema stores `filePath` (the S3 object key) |
| `lib/serializers.ts` | Strips `filePath` from all client-facing course data |
| `components/student/CoursePlayer.tsx` | Student player; points `<video>` at `/api/video/:lessonId` |
| `app/api/admin/media/route.ts` | Admin-only API: browse a bucket folder + issue presigned upload URLs |
| `components/admin/MediaPicker.tsx` | Admin folder browser for picking or uploading a lesson video |

## 1. Storage: Private S3 Bucket

Videos live in an S3 bucket with **block-all-public-access ON**. The bucket is readable only by the CloudFront distribution via **Origin Access Control** — there is no public object URL. Configuration is server-only, via environment variables:

```
AWS_REGION=ap-south-1
S3_BUCKET=hariom-lms-videos
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
```

`lib/s3.ts` exposes:

- `createUploadUrl(filename, contentType, prefix)` — returns a presigned PUT URL plus the object key (`<prefix><name>`, where `prefix` is the folder currently open in the picker; `""` = bucket root) so the browser can upload directly to S3.
- `listBucket({ prefix, token })` — lists **one folder level** of the bucket using `Delimiter: "/"`: returns `folders` (subfolders), `files` (objects at that level), the `parentPrefix`, and a `nextToken` for pagination. `prefix` `""` lists the bucket root.
- `deleteVideo(key)` — removes an object (available for cleanup tooling; not auto-wired).

These functions are server-only (`import "server-only"`) so credentials never reach the client bundle.

## 2. Data Model: How a Lesson References Its Video

In `models/Course.ts`, each lesson stores a single video field:

```ts
filePath: { type: String },  // S3 object key, e.g. "videos/<uuid>/lesson.mp4"
```

`filePath` is the source of truth. It doubles as the resource the CloudFront policy signs (`https://{CLOUDFRONT_DOMAIN}/{filePath}`).

## 3. Security: The Video Field Never Reaches the Client

`lib/serializers.ts` is the single choke point that shapes course documents into client-safe JSON:

- **Public/student serialization** always strips `filePath`. Lessons only expose a boolean `hasVideo`.
- **Admin serialization** (`serializeCourseAdmin`) re-attaches `filePath`, but that path is only used in admin routes protected by `requireAdmin()`.

Because of this, the S3 key is never scrapeable from a page payload — and even the CloudFront URL a student does receive is a time-limited signed link, not a durable file address.

## 4. Playback: Authorize, Then Redirect to a Signed URL

Both the student player (`components/student/CoursePlayer.tsx`) and the public course
page's preview popup (`components/landing/CourseCurriculum.tsx`) render:

```tsx
<video src={`/api/video/${current.id}`} controls controlsList="nodownload" />
```

Every request for that URL goes through `app/api/video/[lessonId]/route.ts`, which performs these steps in order:

1. **Validate** the lesson id is a valid Mongo ObjectId.
2. **Locate the lesson** by searching courses for `modules.lessons._id` (`404` if not found).
3. **Authorize**:
   - **Free preview on a published course → public.** A lesson marked `isFreePreview` whose course is `isPublished` streams to **anyone, no login required** — this is the marketing preview shown in the popup on the public course page.
   - Every other lesson requires a NextAuth session (`401` otherwise), and then:
     - Admins can watch anything.
     - A free preview on an *unpublished* course is open to any signed-in user.
     - Otherwise the user must have a `Purchase` record with `status: "completed"` for the course (`403` otherwise).
5. **Sign** — `getSignedVideoUrl(lesson.filePath)` builds a CloudFront policy scoped to that one file, valid for `VIDEO_URL_TTL` seconds, and signs it with the private key (RSA-SHA1, URL-safe base64 — handled by `@aws-sdk/cloudfront-signer`).
6. **Redirect** — returns `302` with `Location: <signed URL>` and `cache-control: private, no-store`. The browser follows it straight to CloudFront.

### CloudFront signing config

```
CLOUDFRONT_DOMAIN=d12345abcd.cloudfront.net
CLOUDFRONT_KEY_PAIR_ID=...          # public key id in the trusted key group
CLOUDFRONT_PRIVATE_KEY=...          # PEM, base64-encoded in the env var
VIDEO_URL_TTL=3600                  # signed-URL lifetime in seconds (default 1h)
```

The private key is stored base64-encoded so the multi-line PEM survives single-line env storage; `lib/cloudfront.ts` decodes it (or uses it verbatim if it already looks like a PEM).

### Range requests (seeking)

Seeking is handled **by CloudFront**, not by us. Once redirected, the `<video>` element issues its `Range: bytes=...` requests directly to the signed CloudFront URL, which serves `206 Partial Content` from the S3 origin. The 1-hour TTL is deliberately long enough to cover a full viewing session including scrubbing and resuming; the initial redirect is what's gated, and each fresh page load mints a new signed URL.

### Why a redirect instead of proxying

The previous design proxied every byte through the Next.js function. Redirecting to a signed CloudFront URL means **video bandwidth is served by the CDN**, not our compute — cheaper, faster, and globally cached — while enrollment is still enforced on every play because the signed URL is only issued after the access check.

## 5. Admin Workflow: Attaching a Video to a Lesson

1. In the Course Builder, the admin opens the **Media Picker** (`components/admin/MediaPicker.tsx`) via **Add Video** on a lesson.
2. **Browse Library:** `GET /api/admin/media?prefix=<folder>` lists one level of the bucket as a folder tree — the admin navigates folders (breadcrumb back to any parent) and picks a file. Only video files are selectable; other objects are shown but disabled. **Upload New:** the picker calls `POST /api/admin/media` with `{ filename, contentType, prefix }` to get a presigned PUT URL scoped to the **folder currently open in Browse Library**, then uploads the file **directly to S3** from the browser (bypassing the function size/timeout limits). Both endpoints require an admin session; uploads must be `video/*`.
3. The chosen object's key is saved onto the lesson as `filePath` via `PATCH /api/admin/courses/[id]`, validated with Zod.

## 6. Progress Tracking (related behavior)

**A lesson is completed by watching 60% of it**, not by clicking a button. The threshold and its helpers live in `lib/lesson-progress.ts`.

- **Measuring.** `VideoPlayer` reports each `timeupdate` gap through its `onWatch` prop, but only when the gap is small enough to be real playback (`MAX_PLAYBACK_DELTA_SEC`). Every seek path resyncs the reference point first, so dragging the scrub bar accrues nothing — a viewer who scrubs to the end has watched 0%. Watch time is measured in **media** seconds, so playback speed doesn't change the requirement.
- **Recording.** `CoursePlayer` accumulates the total in a ref and flushes `POST /api/progress` every 15s of playback, on lesson switch, on `ended`, and on tab-hide/unmount (`keepalive`). The payload is the **absolute** running total, not a delta, so a dropped request needs no retry — the next one supersedes it.
- **Deciding.** The server is the authority. `/api/progress` reads the lesson's own `durationSec` off the Course doc, merges the incoming total with `$max` (monotonic across tabs and retries), and only then adds the lesson to `completedLessonIds`. A request claiming `complete: true` for a lesson that *has* a runtime is rejected with `400`. It replies `justCompleted` so the player can toast exactly once.
- **Latching.** Completion is one-way; nothing removes an id from `completedLessonIds`.
- **Resuming.** `lessonWatch.<lessonId>.lastPositionSec` feeds `VideoPlayer`'s `startAt`, so a lesson reopens where it was left. Watch time accumulates across sessions, so 30% today plus 30% tomorrow completes the lesson.
- **Unmeasurable lessons.** A lesson with `durationSec: 0` (no video, or a duration the admin never detected) can't be gated, so the player falls back to a manual **Mark as Complete** button and the server accepts it. Keep durations populated via Course Builder → **Detect durations**; an *overstated* runtime would make a lesson impossible to complete, since the video ends before the threshold.

Progress is only recorded for owned courses — free-preview viewing does not create progress records.

## Failure Modes

| Situation | Response |
| --- | --- |
| Invalid lesson id | `400 Invalid lesson` |
| Published free preview, any visitor (incl. logged-out) | `302` → signed URL (public) |
| Not signed in, non-preview lesson | `401 Not authenticated` |
| Lesson/course not found | `404 Lesson not found` |
| Signed in but course not purchased (and not a free preview) | `403 You have not purchased this course` |
| Lesson has no `filePath` | `404 This lesson has no video yet` |
| Signed URL requested after it expired | CloudFront returns `403` (browser re-loads `/api/video/:id` to get a fresh one) |
| Direct CloudFront/S3 access without a valid signature | `403 (MissingKey / AccessDenied)` |

## AWS Infrastructure (one-time setup)

Required before delivery works end-to-end:

1. **S3 bucket** with block-all-public-access ON.
2. **CloudFront distribution** with the bucket as origin via **Origin Access Control** (bucket policy allows only this distribution).
3. **CloudFront key group** holding a public key; the matching private key → `CLOUDFRONT_PRIVATE_KEY`, its id → `CLOUDFRONT_KEY_PAIR_ID`.
4. **IAM user** with `s3:PutObject` / `s3:ListBucket` / `s3:GetObject` on the bucket → access key/secret env vars.
5. **CORS** on the bucket allowing `PUT` from the app origin (for presigned browser uploads).

## Trade-offs & Notes

- **Bandwidth is served by CloudFront**, not the app server — the main win over the old WordPress proxy. Enrollment is still enforced because signed URLs are only minted after the access check.
- **TTL vs. sharing.** A signed URL works for anyone who has it until it expires (`VIDEO_URL_TTL`, default 1h). This window is a deliberate balance: long enough for smooth seeking, short enough to limit link sharing. For stronger control, **CloudFront Signed Cookies** (path-scoped, shorter-lived) are a documented follow-up.
- **`controlsList="nodownload"`** hides the browser download button but is a deterrent, not DRM — a determined user with a valid session can still capture the stream.
- **Site-wide client deterrents** (`components/ContentProtection.tsx`) block right-click and common dev-tools/view-source/save shortcuts. Like `controlsList`, these are friction only and are **not** a substitute for the server-side gating above. Real protection comes from the enrollment check, never exposing the S3 key, and the short-lived signed URLs.
