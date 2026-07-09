# Hari Om Online — Yoga LMS

Online learning platform for **Hari Om Yoga Vidya School, Rishikesh**. Students register, purchase recorded video courses (PayPal), and learn through a dashboard. Admins manage courses, curriculum, videos (stored in WordPress), payments, certificates and announcements.

## Stack

- **Next.js 16** (App Router, Turbopack) + React 19 + TypeScript
- **Tailwind CSS v4** (CSS-first theming in `app/globals.css`)
- **NextAuth v5** (credentials, JWT sessions, role-based access)
- **Mongoose / MongoDB** (all app data)
- **WordPress** (video storage only — media library via REST API + Application Password)
- **PayPal** (prices shown in INR, charged in USD via configurable FX rate)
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
   - `WP_BASE_URL` / `WP_USERNAME` / `WP_APP_PASSWORD` — WordPress site + [Application Password](https://make.wordpress.org/core/2020/11/05/application-passwords-integration-guide/) (create under WP Admin → Users → Profile → Application Passwords)
   - `PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET` / `NEXT_PUBLIC_PAYPAL_CLIENT_ID` — from [PayPal Developer Dashboard](https://developer.paypal.com/dashboard/) (`PAYPAL_ENV=sandbox` for testing)
   - `DEFAULT_FX_RATE_INR_PER_USD` — fallback rate; the live rate is edited in Admin → Settings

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

- Admin → Courses → Manage Course → *Add Video* on a lesson uploads the file **through the app into the WordPress media library** (or picks an existing WP video).
- Students stream via `/api/video/[lessonId]`, which checks enrollment (completed Purchase) and **proxies** the WP file with Range support — the WordPress URL is never exposed. Lessons marked *Free preview* are watchable by any logged-in user.

## How payments work

- Course prices are stored and displayed in **INR**.
- At checkout, the amount is converted to **USD** using the FX rate from Admin → Settings (PayPal cannot charge INR).
- Server-side flow: `create-order` (verifies price from DB) → PayPal buttons → `capture-order` (verifies captured amount + currency before granting access). Enrollment = a `Purchase` document with `status: "completed"`.

## Certificates

Student completes 100% of lessons → requests certificate → admin approves in Admin → Certificates (assigns `HO-YYYY-NNNN`) → student prints/saves the certificate sheet as PDF.

## Deployment notes

- Designed for a Node host (VPS / Railway / Render). On **Vercel**, large video uploads through `/api/admin/wp-media` will hit the ~4.5MB request cap — upload videos directly in WP Admin and use the "Browse Library" picker instead.
- Video streaming proxies through the Next server; for heavy traffic consider WP referer-blocking + signed CDN URLs later.
- Live classes are intentionally deferred (v1 = recorded courses only); the `Batch` model and nav structure leave room to add them.
