> ⚠️ **OUTDATED — superseded by [project-overview-for-client.md](./project-overview-for-client.md). Do not send this file to the client.**
> Several statements below are no longer true: videos moved from WordPress to private AWS S3 + CloudFront; prices are stored and charged in USD (not displayed in ₹); and the platform now sends a full set of automated emails via Resend. Razorpay, Google sign-in, coupons, Spin-to-Win, support tickets, reviews, the teacher directory and the blog are all missing from it entirely.

# Hariom Online LMS — Project Status & Roadmap

**Prepared for:** Hariom Yoga Vidya School, Rishikesh
**Date:** July 2026
**Status:** Version 1 build complete — ready to go live once final content and accounts are provided

---

## What This Platform Is

Hariom Online is your school's own online learning platform. Students from anywhere in the world can visit the website, browse your yoga courses, pay securely online, and start watching the course videos immediately — all inside their personal student dashboard. You (the school) manage everything — courses, videos, students, payments, and certificates — from a private admin panel. No third-party course marketplace is involved; the platform is fully yours.

---

## ✅ What Is Already Built (Version 1)

### 1. Public Website

- A polished landing page introducing the school — courses on offer, how it works, instructor profiles, student testimonials, and a certificate showcase.
- Every course has its own detail page with description, curriculum outline, pricing, and a **Buy Now** button.
- Visitors can sign up or log in directly from the site.

### 2. Student Accounts

- Students create an account with their name, email, and password.
- Logged-in students get a personal dashboard, and can update their profile details anytime from a settings page.

### 3. Online Payments (PayPal)

- Students pay through **PayPal**, which accepts international credit and debit cards — important since many of your students are overseas.
- Prices are displayed in **₹ Indian Rupees**, and the actual charge happens in **US Dollars** using an exchange rate you control from the admin panel.
- The price is always verified on the server before charging, so it can't be tampered with.
- Every payment is recorded and visible in the admin panel's payment history.
- The moment a payment completes, the student gets instant access to the course — no manual step needed.

### 4. Watching Courses (Student Dashboard)

- A **My Courses** area shows everything the student has purchased, with their progress on each.
- The course player shows the video alongside the full lesson list, organised into modules.
- Progress is tracked automatically — finished lessons are ticked off, and the player moves to the next lesson on its own.
- Students can leave and come back later; the course resumes where they left off.
- Selected lessons can be marked as **free previews**, so visitors can sample a course before buying.

### 5. Video Protection

- Your course videos are stored in your own WordPress site's media library — you keep full ownership of the files.
- Videos play **only inside the platform**, and only for students who have paid for that course (or for lessons you've marked as free previews).
- Direct video links are never shown to anyone, so videos can't simply be copied and shared from the website.

### 6. Certificates

- When a student completes 100% of a course, they can request their certificate with one click.
- The request appears in your admin panel for approval. On approval, the platform issues a numbered certificate (e.g., **HO-2026-0001**).
- The student can then view, print, or save their certificate as a PDF — with the school's name and your chosen signatory on it.

### 7. Community Page

- Students see a feed of announcements you post from the admin panel (to everyone, or to students of one specific course).
- Links to your WhatsApp group, Instagram, and YouTube channel are shown so students can stay connected with the school.

### 8. Admin Panel (Your Control Room)

| Section | What you can do |
|---|---|
| **Dashboard** | See total students, revenue (this month and overall), a 6-month revenue chart, recent enrolments, and items needing your attention |
| **Courses** | Create and edit courses — title, pricing, description, thumbnail, instructor — and build the curriculum module-by-module, lesson-by-lesson, attaching videos from your library |
| **Students** | View all registered students and what they've purchased |
| **Payments** | Full payment history with amounts and status |
| **Certificates** | Approve or reject certificate requests in one queue |
| **Announcements** | Post and pin announcements for all students or a specific course |
| **Batches** | Group students into named batches (groundwork for future live classes) |
| **Settings** | Set the currency exchange rate, school contact details, social media links, and the certificate signatory's name and title |

---

## 🔜 What Comes Next (Planned, Not Yet Built)

These were consciously kept out of Version 1 so the core platform could launch first:

1. **Live classes / live batches** — Version 1 is for recorded courses only. The foundation (the Batches section in the admin panel) is already in place, so live cohort-based classes can be added in a future phase.
2. **Automatic emails** — At present the platform does not send emails (payment receipts, welcome emails, certificate-approved notifications). This is a natural next addition.
3. **Richer community features** — The community page currently shows announcements and social links. A discussion area or chat could be added later if desired.
4. **Your real course content** — The 5 courses currently on the site are sample placeholders used for building and testing. They will be replaced with your actual course videos, descriptions, and prices before launch.
5. **Video delivery optimisation (optional)** — Videos currently stream through the platform's own server, which is perfectly fine at launch scale. If student numbers grow significantly, delivery can be upgraded for even smoother playback worldwide.

---

## 📋 What We Need From You to Go Live

1. **Database account** — MongoDB Atlas credentials, or your go-ahead for us to set up the account.
2. **WordPress access** — access to your WordPress site (an "application password") so the platform can store and stream your videos from it.
3. **PayPal business account** — your live PayPal business credentials to switch payments from test mode to real payments.
4. **Course content** — final videos, course descriptions, pricing, and instructor names/photos for each course.
5. **School details** — certificate signatory name and title, support email and phone, and your WhatsApp / Instagram / Facebook / YouTube links.

---

## How It All Fits Together

A student's journey through the platform, start to finish:

1. Visitor lands on the website and browses your courses.
2. They create an account and pay via PayPal.
3. The course appears instantly in their dashboard.
4. They watch lessons; progress is tracked automatically.
5. On finishing 100%, they request a certificate.
6. You approve it from the admin panel — they print or download it.

---

## Current Status

The Version 1 platform is **fully built and working**. It goes live as soon as the accounts and content listed above are provided and loaded in. After launch, we can plan the next phase — starting with live classes and automatic emails.
