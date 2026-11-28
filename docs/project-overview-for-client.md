# Hariom Online — Project Overview

**Prepared for:** Hariom Yoga Vidya School, Tapovan, Rishikesh
**Website:** https://hariomonlineyogaclasses.com
**Document date:** July 2026

This document explains, in plain English, what has been built, how the pieces fit together, and every outside service the platform depends on. It supersedes the earlier `project-status.md`.

---

## 1. What This Platform Is

Hariom Online is your school's own online learning platform — not a page on someone else's marketplace. Students anywhere in the world can browse your courses, pay securely, and start watching immediately inside their personal dashboard. You run everything — courses, videos, students, payments, certificates, discounts, announcements — from a private admin panel.

It is one single application covering three distinct audiences:

| Area | Who sees it | Address |
|---|---|---|
| **Public website** | Anyone | `/`, `/courses`, `/about`, `/contact`, `/blog` |
| **Student portal** | Logged-in students | `/app/…` |
| **Admin panel** | You and your staff only | `/admin/…` |

---

## 2. The Public Website

- **Home page** — hero, trust bar, course grid, a free sample lesson anyone can watch, "how it works", format comparison, instructor profiles, student testimonials, an Instagram photo grid, certificate showcase, and an FAQ section you control from the admin panel.
- **Courses** — a catalogue page plus a full detail page per course: description, curriculum accordion, faculty, tags, student reviews, and the buy box.
- **About** and **Contact** — the contact form emails your inbox and stores every enquiry in the database.
- **Blog** — powered by a separate WordPress site (see §5). Optional; if no blog is connected the section simply shows an empty state.
- **Legal pages** — privacy policy, terms & conditions, refund policy, cookie policy, disclaimer.
- **Search-engine setup** — an automatically generated `sitemap.xml` and `robots.txt`, correct canonical URLs on every page, and per-page titles and descriptions. Private areas (`/admin`, `/app`) are excluded from search engines.
- **Two extra conversion tools** — a course promo popup, and a "Spin to Win" discount wheel (one spin per account, prize weighted in your favour, mints a single-use coupon valid 7 days).

---

## 3. The Student Portal

- **Dashboard** — enrolled courses with progress, plus your announcements. A short guided tour runs on first visit.
- **Course player** — video alongside the module/lesson list. Progress is *watch-verified*: a lesson only counts as complete after roughly 60% of its actual runtime has been watched, and skipping ahead does not count. The player auto-advances and resumes exactly where the student left off.
- **Certificates** — at 100% completion a student requests their certificate with one click. Once you approve it, the platform issues a numbered certificate (e.g. `HO-2026-0001`) that the student can view, print, or save as PDF.
- **Community** — announcement feed plus links to your WhatsApp group, Instagram, Facebook and YouTube.
- **Support** — a proper Help Centre. Students raise tickets by category (billing, course, technical, certificate, account); you reply from the admin panel and the student is emailed. You can also add internal notes that students never see.
- **Settings** — profile details, profile photo upload, password change.

**Single-device sign-in.** An account can only be signed in on one device at a time. Signing in somewhere new requires a one-time code emailed to the account holder, and the previous device is signed out. This is deliberate — it stops one paid login being shared around a group.

---

## 4. The Admin Panel

| Section | What you can do |
|---|---|
| **Dashboard** | Total students, revenue this month and overall, a 6-month revenue chart, recent enrolments, and items needing attention |
| **Courses** | Full course builder — details, pricing, thumbnail, tags, faculty; build the curriculum module-by-module and lesson-by-lesson, pick videos from your media library, drag to reorder, video length detected automatically |
| **Students** | Every registered student and what they have purchased |
| **Teachers** | Teacher directory with photos, bios, specialisation and years of experience |
| **Batches** | Group students into named batches (groundwork for future live cohorts) |
| **Payments** | Complete payment history — amount, method, status, coupon used |
| **Coupons** | Create percentage, fixed-amount or 100%-off codes; scope them to specific courses or all; set usage caps and expiry dates |
| **Certificates** | One approval queue for all certificate requests |
| **Reviews** | Approve or reject student course reviews before they appear publicly |
| **Announcements** | Post and pin announcements to everyone or to one course's students |
| **Support** | Answer student tickets, set status, add private internal notes |
| **Settings** | School contact details, social links, certificate signatory, platform fee, and the USD→INR exchange rate |

---

## 5. Third-Party Services Used

Everything the platform depends on, what it does, and what it costs you. **Accounts marked "you own"** must be in the school's name — they hold your data and your money.

### Core infrastructure

| Service | What it does here | Ownership & cost |
|---|---|---|
| **MongoDB Atlas** | The database. Stores every course, student, payment, certificate, review, ticket and enquiry. | You own. Free tier available; paid tiers scale with data. |
| **Amazon S3** | Private storage for all course videos and uploaded images. The bucket is not publicly readable — nothing in it can be reached by URL. | You own (AWS account). Pay per GB stored. |
| **Amazon CloudFront** | Delivers the videos worldwide, fast. Each play is authorised individually and given a signed link that expires (1 hour by default), so links cannot be shared or hotlinked. | You own (same AWS account). Pay per GB delivered. |
| **Hosting** | The application itself runs on any standard Node.js host (Vercel, or a VPS). | You own. |

### Payments

| Service | What it does here | Ownership & cost |
|---|---|---|
| **PayPal** | The primary checkout. Accepts international credit and debit cards — important for overseas students. Currently configured **live**. | You own (PayPal Business). PayPal's per-transaction fee. |
| **Razorpay** | Optional Indian checkout in ₹. It stays **completely hidden** until you enter a USD→INR rate in Admin → Settings. | You own. Razorpay's per-transaction fee. |

### Accounts & communication

| Service | What it does here | Ownership & cost |
|---|---|---|
| **Auth.js** | The sign-in system itself. Runs inside the platform — no external account or fee. | Included. |
| **Google Sign-In (OAuth)** | Lets students sign in with their Google account instead of a password. | You own (Google Cloud project). Free. |
| **Gmail SMTP** | Sends every automated email: email verification, password reset, new-device sign-in code, purchase confirmation, support replies, and the contact-form notification to your inbox. Uses Nodemailer with Gmail SMTP. | You own a Google account. |

### Content & marketing

| Service | What it does here | Ownership & cost |
|---|---|---|
| **WordPress** | Optional. Used *only* as the blog behind `/blog` — the platform reads published posts and re-publishes them in the site's own design, including SEO fields from Yoast or Rank Math. It stores **no** course videos. | You own. Optional. |
| **Google Analytics 4** | Visitor and traffic reporting. | You own. Free. |
| **Google Tag Manager** | Lets you add or change marketing tags (ads pixels, conversion tracking, chat widgets) yourself, without a developer or a redeploy. Container `GTM-PS9RMW43`. | You own. Free. |
| **Yandex Metrica** | Second analytics tool, adding heatmaps and Webvisor session recordings. Counter `111073151`. | You own. Free. |
| **Google reCAPTCHA v3** | Invisible spam protection on the contact form. Scores each submission behind the scenes — genuine visitors are never shown a puzzle. | You own. Free. |
| **Google Fonts** | The two typefaces (Rubik, Cormorant Garamond). Downloaded once at build time and served from your own site, so no visitor data reaches Google. | Free, no account. |

### Not integrations — just links

**WhatsApp** (floating button and community link) and **Instagram** (photo grid on the home page) are plain outbound links. No API, no account connection, and the Instagram grid is a hand-picked set of images rather than a live feed.

> **A note on the two analytics tools.** GA4 is loaded directly by the site *and* Tag Manager is loaded alongside it. Please do **not** also add a GA4 tag inside the Tag Manager container — that would count every page view twice and inflate your reports.

### Deliberately not used

No SMS provider (all one-time codes go by email), no Stripe, no Cloudinary or Bunny or Mux, no CRM, no live-chat widget, no error-tracking service, no push notifications.

---

## 6. How Pricing and Money Work

- **Every price is stored and charged in US Dollars.** `Course.priceUSD` is the single source of truth, and all revenue reporting is in USD.
- **Indian Rupees are derived, not stored.** If you set a USD→INR rate in Settings, Razorpay appears and charges the converted amount. The rate used is recorded against each payment, so historical figures stay accurate even after you change it.
- **The price is always recalculated on the server** before charging. A discount or total sent from the browser is never trusted, so prices cannot be tampered with.
- **Coupons** — percentage, fixed amount, or 100% off; limited to certain courses or valid on all; optional usage cap and expiry. A 100%-off coupon enrols the student directly, since no payment gateway can charge zero.
- **Platform fee** — an optional fee (none, a percentage, or a fixed amount) added at checkout, with a label of your choosing.
- **Access is instant.** The moment a payment is confirmed, the course appears in the student's dashboard, and a confirmation email goes out. No manual step.
- **Duplicate purchases are blocked** — a student who already owns a course cannot buy it twice.

---

## 7. Security & Content Protection

- **Videos are never exposed.** Files live in a private bucket. Each play request is checked — is this person signed in, and have they paid for this course? — and only then is a short-lived signed link issued. The underlying file address is never shown in the page.
- **Free previews** are the deliberate exception: lessons you mark as previews play for anyone.
- **Passwords** are stored as one-way bcrypt hashes; nobody, including us, can read them.
- **Email verification** is required before a new account can sign in.
- **One-time codes** (verification, password reset, device sign-in) expire after 10 minutes, allow 5 attempts, and are themselves stored hashed.
- **One device at a time**, as described in §3.
- **Right-click, F12 and "save page" are blocked** on the site. This is a deterrent against casual copying — worth having, but no browser-side measure can stop a determined person recording their own screen. The signed-link video system is the real protection.

---

## 8. What You Need to Provide

1. **MongoDB Atlas** — connection details, or approval for us to create the account in your name.
2. **AWS** — an account with an S3 bucket, a CloudFront distribution, and access keys. (Already configured; ownership should be transferred to the school.)
3. **PayPal Business** — live credentials. (Already live.)
4. **Razorpay** — only if you want ₹ checkout. Live keys, plus a USD→INR rate set in Settings.
5. **Gmail SMTP** — a Google account with 2-Step Verification enabled and an App Password configured as `SMTP_PASS`. Configure `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_SECURE=true`, and `SMTP_USER` with the Gmail address. `SMTP_FROM_NAME` controls the sender display name.
6. **Google** — a Cloud project for Sign-In, plus your Analytics, Tag Manager and reCAPTCHA accounts.
7. **Course content** — final videos, descriptions, prices, instructor names and photos. *The courses currently on the site are placeholders used for building and testing.*
8. **School details** — certificate signatory name and title, support email and phone, and your social media links.
9. **WordPress** — only if you want the blog. The site's public address is enough; no password is needed, since posts are read publicly.

---

## 9. What Is Not Built

Consciously left out of this version:

1. **Live classes / live cohorts** — the platform serves recorded courses. The Batches section is the groundwork for adding these later.
2. **A live Instagram feed** — the home-page grid is a static, hand-picked set of images. A real embed needs Instagram API access.
3. **Discussion forum or student chat** — the community page shows announcements and social links only.
4. **An inbox for contact-form enquiries in the admin panel** — enquiries are saved to the database and emailed to you, but there is no screen for browsing past ones yet.
5. **Mobile apps** — the site is fully responsive and works well on phones, but there is no App Store / Play Store app.
6. **SMS notifications, a CRM, and automated error monitoring.**

---

## 10. A Student's Journey, End to End

1. A visitor finds the site, browses your courses, and watches the free sample lesson.
2. They create an account and confirm their email with a 6-digit code.
3. They buy a course through PayPal (or Razorpay in ₹), optionally with a coupon or a Spin-to-Win discount.
4. Access is granted instantly and a confirmation email arrives.
5. They watch lessons; progress is tracked by genuine watch time and resumes across devices.
6. They can leave a review (you approve it) and raise a support ticket if they need help.
7. At 100% completion they request their certificate.
8. You approve it in the admin panel; they view, print, or download it as a PDF.
