# Adding Videos to Courses — Under the AWS/CloudFront Design

> This explains how an admin would add a video to a course **if we adopt the AWS
> CloudFront Signed-URL architecture** described in
> [aws-secure-video-design-explained.md](./aws-secure-video-design-explained.md).
>
> ⚠️ **This is a proposed/future workflow.** Today the LMS stores videos in
> WordPress (`wpMediaId` + `videoUrl`) and streams them through the
> `/api/video/[lessonId]` proxy. The steps below describe what the admin
> experience would become after migrating to S3 + CloudFront. Where the design
> differs from what exists now, it's called out.

---

## 1. What Changes vs. Today

| Concept | Today (WordPress) | Under AWS/CloudFront |
|---|---|---|
| Where the file lives | WordPress media library | **S3 origin bucket** (private, locked to CloudFront) |
| What the lesson stores | `wpMediaId` + cached `videoUrl` | **`filePath`** (the S3 key), e.g. `ashtanga/001-introduction.mp4` |
| How the admin uploads | Browse/Upload to WP via `WpMediaPicker` | Upload to S3 (presigned PUT), then record the key |
| How students watch | Proxy streams WP bytes through our server | Browser hits **CloudFront directly** with a 120s **signed URL** |
| Secrets | `WP_*` app password | `CLOUDFRONT_DOMAIN`, `CLOUDFRONT_KEY_PAIR_ID`, `CLOUDFRONT_PRIVATE_KEY`, plus `S3_BUCKET` + AWS upload creds |

The **key data-model shift**: a lesson no longer points at a WordPress attachment.
It points at a **path inside the bucket**. That path is exactly the `{FILE_PATH}`
the signing algorithm needs (see the design doc, Step 1).

Proposed `LessonSchema` change in [`models/Course.ts`](../models/Course.ts):

```diff
  const LessonSchema = new Schema({
    title:         { type: String, required: true, trim: true },
    order:         { type: Number, default: 0 },
-   wpMediaId:     { type: Number },   // WordPress attachment id
-   videoUrl:      { type: String },   // cached WP source_url
+   filePath:      { type: String },   // S3 key, e.g. "ashtanga/001-introduction.mp4"
    durationSec:   { type: Number, default: 0 },
    isFreePreview: { type: Boolean, default: false },
    description:   { type: String },
  });
```

As with the WP fields today, `filePath` is **server-only** — it must be stripped
out in [`lib/serializers.ts`](../lib/serializers.ts) so students only ever see
`hasVideo: true/false`, never the raw S3 key.

---

## 2. The Storage Layout (Why the Directory Structure Matters)

The design uses a **strict directory structure** as the resource identity:

```
s3://{bucket}/
  ashtanga/
    001-introduction.mp4
    002-sun-salutation.mp4
  meditation/
    001-breath-basics.mp4
  ayurveda/
    001-doshas.mp4
```

This maps cleanly to the course model: the folder is effectively the course/category
(`category` enum is `yttc | meditation | ayurveda`) and the filename is the lesson.
The full key (`ashtanga/001-introduction.mp4`) becomes the lesson's `filePath` **and**
the `{FILE_PATH}` in the CloudFront policy. One value, two jobs.

**Naming convention (recommended):** `{course-or-category}/{NNN}-{slug}.mp4` — zero-padded
order prefix keeps files sorted and human-readable, and avoids collisions.

---

## 3. The Admin Upload Flow (Step by Step)

From the admin's point of view, the UX stays almost identical to today — the change
is behind the "Add Video" button.

1. **Open the course builder.**
   Admin → `Courses` → pick a course → this loads
   [`components/admin/CourseBuilder.tsx`](../components/admin/CourseBuilder.tsx).

2. **Find the lesson.**
   Expand the module, locate the lesson row. Each row shows a
   **"Video Ready" (green) / "Missing Video" (red)** pill — under AWS this pill is
   driven by whether `filePath` is set (instead of `wpMediaId || videoUrl`).

3. **Click "Add Video"** (or "Change" to replace an existing one).
   This opens the media picker modal (the AWS equivalent of `WpMediaPicker`).

4. **Choose "Upload New" or "Browse Library".**
   - **Upload New:** pick an `.mp4` from disk. The convention prompt suggests a key
     like `ashtanga/003-warrior-poses.mp4`.
   - **Browse Library:** list objects already in the S3 bucket (via a `ListObjectsV2`
     call) and select an existing one — useful when the file was uploaded out-of-band.

5. **The upload happens (see §4 for the mechanism).**
   The file lands in the private S3 bucket under its key. The picker returns
   `{ filePath: "ashtanga/003-warrior-poses.mp4" }`.

6. **The key is written onto the lesson (in memory).**
   CourseBuilder sets `lesson.filePath`. The pill flips to **"Video Ready."**

7. **Click "Save Changes."**
   CourseBuilder PATCHes `/api/admin/courses/[id]` with the full module/lesson tree.
   [`app/api/admin/courses/[id]/route.ts`](../app/api/admin/courses/[id]/route.ts)
   persists `filePath` per lesson (replacing where it writes `wpMediaId`/`videoUrl` today).

That's it — no signed URL is generated at upload time. Signing happens **later**,
per-play, when a student opens the lesson.

---

## 4. How the Upload Actually Reaches S3

The design doc covers *serving* videos but not *uploading* them, so this is the
piece we'd design. Two viable approaches:

### Option A — Presigned PUT upload (recommended)
The browser uploads **directly to S3**, so large video files never pass through our
Next.js server (avoids the 300s function limit and memory pressure).

```
Admin browser                 Our backend                 S3
     │                             │                        │
     │ 1. "I want to upload        │                        │
     │    ashtanga/003.mp4"        │                        │
     │ ───────────────────────────►│  requireAdmin()        │
     │                             │  createPresignedPost / │
     │                             │  presigned PUT URL      │
     │ 2. presigned URL ◄──────────│  (scoped to that key,   │
     │                             │   content-type video/*, │
     │                             │   short expiry)         │
     │ 3. PUT file bytes ───────────────────────────────────►│  object stored
     │ 4. tell backend "done: ashtanga/003.mp4"              │
     │ ───────────────────────────►│  (optional: verify HeadObject)
```

- New route, e.g. `POST /api/admin/s3-upload-url` → returns a presigned URL scoped to
  a specific key + `video/*` content type + short expiry. Guarded by `requireAdmin()`.
- Uses `@aws-sdk/client-s3` + `@aws-sdk/s3-presigned-post` (new dependencies).
- The admin's AWS upload credentials stay **server-side**; the browser only ever sees
  a one-time, narrowly-scoped presigned URL.

### Option B — Server-proxied upload
Mirror today's WordPress flow: browser POSTs the file to
`/api/admin/s3-media`, the server streams it to S3 with `PutObjectCommand`. Simpler,
but the file transits our function (subject to timeout/memory limits on big videos).
Fine as a first cut; Option A scales better.

Either way, the bucket stays **private** — uploading does not make objects public.
Access is *only* ever granted later via a signed CloudFront URL.

---

## 5. What Happens When a Student Presses Play

This is the part the design doc already specifies. After the admin has set `filePath`:

1. Student opens the lesson; `CoursePlayer` calls our backend for a link **at that moment**.
2. Backend runs the access check (admin, or `isFreePreview`, or a `completed` Purchase) —
   the same gate as [`app/api/video/[lessonId]/route.ts`](../app/api/video/[lessonId]/route.ts)
   today.
3. If allowed, backend generates a **CloudFront Signed URL** for `lesson.filePath`,
   valid **120 seconds** (RSA-SHA1 signature, URL-safe Base64 — see the design doc).
4. Backend returns the signed URL; the player sets it as the `<video src>` and playback
   begins straight from CloudFront.

Compared to today, our server stops proxying video bytes — it only issues a signed URL
and steps out of the data path. That's the main performance win of the AWS design.

> **Admin note:** because links expire in 120s, an admin previewing a course sees the
> same behavior as a student — the URL must be minted when the player opens, never
> pre-generated for a list.

---

## 6. Infrastructure & Config the Admin/Deployer Must Provision

| Value | Purpose | Where |
|---|---|---|
| `S3_BUCKET` | Origin bucket name | env var |
| AWS upload credentials (IAM key/secret or role) | Let the backend issue presigned PUT / put objects | env var / role — **server only** |
| `CLOUDFRONT_DOMAIN` | e.g. `d12345abcd.cloudfront.net` | env var |
| `CLOUDFRONT_KEY_PAIR_ID` | Public key id CloudFront verifies against | env var |
| `CLOUDFRONT_PRIVATE_KEY` | `.pem` used to sign URLs | 🔴 **secret** env var |

Plus AWS-side setup (one-time, by whoever owns the AWS account):
- S3 bucket **not public**; Origin Access Control so only CloudFront can read it.
- CloudFront distribution with the origin locked down and a **trusted key group** for signing.
- The signing key pair registered in CloudFront.

None of these AWS env vars exist in the repo today (`.env.example` has only `WP_*`,
`MONGODB_URI`, `PAYPAL_*`), which is the clearest signal this is not yet built.

---

## 7. Migration Checklist (WordPress → AWS)

If/when we switch, adding videos changes only slightly for the admin, but under the
hood we'd need:

- [ ] Add `filePath` to `LessonSchema`; keep `wpMediaId`/`videoUrl` during transition.
- [ ] Strip `filePath` in `serializeCourse` (student), expose it in `serializeCourseAdmin`.
- [ ] Build the S3 upload route (presigned PUT) + a bucket-browse route.
- [ ] Swap `WpMediaPicker` for an `S3MediaPicker` (same two-tab UX: Upload / Browse).
- [ ] Replace the WP proxy in `/api/video/[lessonId]` with signed-URL generation
      (keep the identical enrollment/access checks).
- [ ] Provision the S3 bucket, CloudFront distribution, key group, and env vars.
- [ ] (Optional) One-off script to copy existing WP videos into S3 and backfill `filePath`.

---

## 8. TL;DR

Under the AWS design, adding a video is the same three clicks for the admin —
**open course → lesson "Add Video" → upload/pick → Save** — but the file goes to a
**private S3 bucket** and the lesson stores an **S3 key (`filePath`)** instead of a
WordPress id. Nothing is made public at upload time. When a student later presses play,
the backend mints a **120-second CloudFront signed URL** for that `filePath`, and the
browser streams straight from the CDN.
