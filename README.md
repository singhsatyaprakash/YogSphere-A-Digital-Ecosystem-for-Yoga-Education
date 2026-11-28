# Hariom Online — Yoga LMS

Online learning platform for **Hariom Yoga Vidya School, Rishikesh**. Students register, purchase recorded video courses (PayPal), and learn through a dashboard. Admins manage courses, curriculum, videos (stored on AWS S3, delivered via CloudFront signed URLs), payments, certificates and announcements.

## Stack

- **Next.js 16** (App Router, Turbopack) + React 19 + TypeScript
- **Tailwind CSS v4** (CSS-first theming in `app/globals.css`)
- **NextAuth v5** (credentials, JWT sessions, role-based access)
- **Mongoose / MongoDB** (all app data)
- **AWS S3 + CloudFront** (private video storage + short-lived signed-URL delivery)
- **PayPal** (prices stored, charged, and displayed in USD)
- Rubik font, plum `#734875` / gold `#c89b3c` / navy `#1a2b4a` theme

## Areas

| Path | What |
|---|---|
| `/` | Marketing landing page + login/signup modal |
| `/courses/[slug]` | Public course detail + PayPal buy box |
| `/app` | Student dashboard (courses, player, certificates, community, settings) |
| `/admin` | Admin panel (overview, students, course builder, batches, payments, certificates, announcements, settings) |

## Setup

1. **Install**

   ```bash
   npm install
   ```

2. **Environment** — copy `.env.example` to `.env.local` and fill in:

   - `MONGODB_URI` — MongoDB Atlas connection string
   - `AUTH_SECRET` — random 32-byte base64 string
   - `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` — seeded admin account
   - `AWS_REGION` / `S3_BUCKET` / `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` — private S3 bucket + IAM user for uploads
   - `CLOUDFRONT_DOMAIN` / `CLOUDFRONT_KEY_PAIR_ID` / `CLOUDFRONT_PRIVATE_KEY` / `VIDEO_URL_TTL` — CloudFront distribution + signing key group (see [docs/video-delivery.md](docs/video-delivery.md) for the one-time AWS setup)
   - `PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET` / `NEXT_PUBLIC_PAYPAL_CLIENT_ID` — from [PayPal Developer Dashboard](https://developer.paypal.com/dashboard/) (`PAYPAL_ENV=sandbox` for testing)

3. **Seed** (admin user + 5 courses + welcome announcement; idempotent)

   ```bash
   npm run seed
   ```

4. **Run**

   ```bash
   npm run dev
   ```

   Log in at `/login` with the seeded admin credentials → you land in `/admin`.

## How video storage works

- Admin → Courses → Manage Course → *Add Video* on a lesson uploads the file **directly to a private S3 bucket** via a presigned URL (or picks an existing S3 video).
- Students play via `/api/video/[lessonId]`, which checks enrollment (completed Purchase) and **302-redirects to a short-lived CloudFront signed URL** — the S3 key is never exposed and CloudFront serves the bytes. Lessons marked *Free preview* are watchable by any logged-in user. See [docs/video-delivery.md](docs/video-delivery.md).

## How payments work

- Course prices and payment reporting use **USD**. Students can pay with PayPal or, when configured, Razorpay in INR. Both gateways recalculate the course price, coupon and platform fee on the server before creating an order.
- A purchase grants access only after the server verifies the provider payment and marks its `Purchase` record `completed`. PayPal capture and Razorpay signature/captured-amount verification are handled server-side.
- MongoDB stores payment records and course entitlements; actual funds are processed and settled by the provider into the merchant's provider account. The application does not hold a wallet or report a bank balance.
- See [the detailed payment workflow](docs/payments/README.md) for the student journey, API routes, amount calculations, persistence fields, payment states, configuration, and current limitations.

## Certificates

Student completes 100% of lessons → requests certificate → admin approves in Admin → Certificates (assigns `HO-YYYY-NNNN`) → student prints/saves the certificate sheet as PDF.

## Deployment notes

- Runs on any Node host (VPS / Railway / Render) or **Vercel**. Large video uploads go **directly from the browser to S3** via presigned PUT URLs, so they don't hit the platform request-size cap.
- Video bandwidth is served by CloudFront, not the app server. Signed URLs expire after `VIDEO_URL_TTL` (default 1h); consider CloudFront signed cookies later for stronger anti-sharing.
- Live classes are intentionally deferred (v1 = recorded courses only); the `Batch` model and nav structure leave room to add them.
