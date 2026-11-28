# YogSphere API Routes Documentation

This document provides comprehensive documentation of all API routes, including request/response structures, authentication requirements, and usage examples.

---

## Table of Contents

1. [Authentication Routes](#authentication-routes)
2. [Account Routes](#account-routes)
3. [Course Routes](#course-routes)
4. [Payment Routes](#payment-routes)
5. [Progress & Learning Routes](#progress--learning-routes)
6. [Certificate Routes](#certificate-routes)
7. [Review Routes](#review-routes)
8. [Support Routes](#support-routes)
9. [Admin Routes](#admin-routes)
10. [Media Routes](#media-routes)
11. [Other Routes](#other-routes)

---

## Authentication Routes

### Base Path: `/api/auth`

#### 1. **Register User**

- **Path:** `/api/auth/register`
- **Method:** `POST`
- **Auth Required:** No
- **Description:** Create a new user account and send verification code via email

**Request:**

```json
{
  "name": "string (2-100 chars)",
  "email": "string (valid email)",
  "password": "string (minimum 8 chars)"
}
```

**Response (201):**

```json
{
  "ok": true,
  "requiresVerification": true
}
```

**Error (400):**

```json
{
  "error": "An account with this email already exists | Invalid input"
}
```

---

#### 2. **Login Pre-check**

- **Path:** `/api/auth/login/precheck`
- **Method:** `POST`
- **Auth Required:** No
- **Description:** Verify credentials and determine login flow (single-device management)

**Request:**

```json
{
  "email": "string",
  "password": "string"
}
```

**Response (200):**

```json
{
  "status": "ok | invalid | unverified | otp_required | error"
}
```

**Status Values:**

- `ok` - Credentials valid, no active device, proceed with sign-in
- `invalid` - Wrong email/password
- `unverified` - Email not verified yet
- `otp_required` - Another device is active; takeover code emailed
- `error` - Server error

---

#### 3. **Verify Email**

- **Path:** `/api/auth/verify`
- **Method:** `POST`
- **Auth Required:** No
- **Description:** Confirm email address with 6-digit verification code

**Request:**

```json
{
  "email": "string (valid email)",
  "code": "string (6-digit code)"
}
```

**Response (200):**

```json
{
  "ok": true
}
```

**Error (400):**

```json
{
  "error": "That code is incorrect | That code has expired | Too many attempts",
  "reason": "invalid | expired | too_many_attempts"
}
```

---

#### 4. **Resend Verification Code**

- **Path:** `/api/auth/verify/resend`
- **Method:** `POST`
- **Auth Required:** No
- **Description:** Resend email verification code to user

**Request:**

```json
{
  "email": "string (valid email)"
}
```

**Response (200):**

```json
{
  "ok": true
}
```

---

#### 5. **Forgot Password**

- **Path:** `/api/auth/password/forgot`
- **Method:** `POST`
- **Auth Required:** No
- **Description:** Request password reset code via email

**Request:**

```json
{
  "email": "string (valid email)"
}
```

**Response (200):**

```json
{
  "ok": true
}
```

---

#### 6. **Reset Password**

- **Path:** `/api/auth/password/reset`
- **Method:** `POST`
- **Auth Required:** No
- **Description:** Reset password with verification code

**Request:**

```json
{
  "email": "string (valid email)",
  "code": "string (6-digit code)",
  "password": "string (minimum 8 chars)"
}
```

**Response (200):**

```json
{
  "ok": true
}
```

**Error (400):**

```json
{
  "error": "That code is incorrect | That code has expired | Too many attempts",
  "reason": "invalid | expired | too_many_attempts"
}
```

---

#### 7. **NextAuth Handlers**

- **Path:** `/api/auth/[...nextauth]`
- **Methods:** `GET`, `POST`
- **Auth Required:** Varies
- **Description:** NextAuth configuration endpoints (sign in, sign out, callbacks)

---

## Account Routes

### Base Path: `/api/account`

#### 1. **Update Account**

- **Path:** `/api/account`
- **Method:** `PATCH`
- **Auth Required:** Yes (User)
- **Description:** Update user profile and password

**Request:**

```json
{
  "name": "string (2-100 chars) [optional]",
  "phone": "string (max 30 chars) [optional]",
  "currentPassword": "string [required if changing password]",
  "newPassword": "string (min 8 chars) [optional]"
}
```

**Response (200):**

```json
{
  "ok": true
}
```

**Error (400):**

```json
{
  "error": "Current password is required | Current password is incorrect | Invalid input"
}
```

---

#### 2. **Upload Avatar**

- **Path:** `/api/account/avatar`
- **Method:** `POST`
- **Auth Required:** Yes (User)
- **Content-Type:** `multipart/form-data`
- **Description:** Upload user profile image

**Request:**

- Form field `file`: Image file (JPEG, PNG, WebP)
- Max size: 4 MB
- Supported types: JPEG, PNG, WebP

**Response (200):**

```json
{
  "ok": true,
  "avatarUrl": "string (CDN URL to the avatar)"
}
```

**Error (400):**

```json
{
  "error": "No file uploaded | Please upload a JPEG, PNG or WebP image | Image must be 4 MB or smaller"
}
```

---

#### 3. **Delete Avatar**

- **Path:** `/api/account/avatar`
- **Method:** `DELETE`
- **Auth Required:** Yes (User)
- **Description:** Remove user profile image

**Response (200):**

```json
{
  "ok": true
}
```

---

## Course Routes

### Base Path: `/api/admin/courses` (Admin only)

#### 1. **Get All Courses**

- **Path:** `/api/admin/courses`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)
- **Description:** Retrieve all courses sorted by order and creation date

**Response (200):**

```json
{
  "courses": [
    {
      "_id": "ObjectId",
      "title": "string",
      "slug": "string",
      "subtitle": "string (optional)",
      "category": "yttc | meditation | ayurveda",
      "level": "string (optional)",
      "durationLabel": "string (optional)",
      "priceUSD": "number",
      "compareAtPriceUSD": "number (optional)",
      "thumbnail": "string (optional)",
      "isPublished": "boolean",
      "order": "number",
      "createdAt": "ISO 8601 date",
      "updatedAt": "ISO 8601 date"
    }
  ]
}
```

---

#### 2. **Create Course**

- **Path:** `/api/admin/courses`
- **Method:** `POST`
- **Auth Required:** Yes (Admin)
- **Description:** Create a new course

**Request:**

```json
{
  "title": "string (3-200 chars)",
  "slug": "string (kebab-case, 100 chars max)",
  "subtitle": "string (max 300 chars) [optional]",
  "category": "yttc | meditation | ayurveda [optional, default: yttc]",
  "level": "string (max 50 chars) [optional]",
  "durationLabel": "string (max 100 chars) [optional]",
  "priceUSD": "number (>= 0)",
  "thumbnail": "string (max 300 chars) [optional]",
  "tags": ["string array, max 6 tags"]
}
```

**Response (201):**

```json
{
  "course": {
    "_id": "ObjectId",
    "title": "string",
    "slug": "string",
    "priceUSD": "number",
    "isPublished": false,
    "order": "number",
    "modules": []
  }
}
```

**Error (409):**

```json
{
  "error": "A course with this slug already exists"
}
```

---

#### 3. **Update Course**

- **Path:** `/api/admin/courses/[id]`
- **Method:** `PATCH`
- **Auth Required:** Yes (Admin)
- **Description:** Update course details and structure

**Request:**

```json
{
  "title": "string (3-200 chars) [optional]",
  "subtitle": "string (max 300 chars) [optional]",
  "description": "string (max 20000 chars) [optional]",
  "category": "yttc | meditation | ayurveda [optional]",
  "level": "string (max 50 chars) [optional]",
  "durationLabel": "string (max 100 chars) [optional]",
  "priceUSD": "number (>= 0) [optional]",
  "compareAtPriceUSD": "number (>= 0) [optional]",
  "thumbnail": "string (max 300 chars) [optional]",
  "features": ["string array, max 300 chars per item] [optional]",
  "tags": ["string array, max 6 tags"] [optional]",
  "instructor": {
    "name": "string (max 120 chars)",
    "title": "string (max 120 chars) [optional]"
  },
  "teachers": [
    {
      "teacherId": "ObjectId (valid teacher)",
      "topic": "string (max 200 chars) [optional]"
    }
  ],
  "modules": [
    {
      "id": "string (lesson _id, for existing modules) [optional]",
      "title": "string (1-300 chars)",
      "lessons": [
        {
          "id": "string (for existing lessons) [optional]",
          "title": "string (1-300 chars)",
          "filePath": "string (max 1024 chars) [optional]",
          "durationSec": "number (>= 0)",
          "isFreePreview": "boolean",
          "description": "string (max 5000 chars) [optional]"
        }
      ]
    }
  ]
}
```

**Response (200):**

```json
{
  "course": { ...course object }
}
```

---

## Payment Routes

### Base Path: `/api/paypal` and `/api/razorpay`

#### 1. **Create PayPal Order**

- **Path:** `/api/paypal/create-order`
- **Method:** `POST`
- **Auth Required:** Yes (User)
- **Description:** Create a PayPal order for course purchase

**Request:**

```json
{
  "courseId": "ObjectId",
  "couponCode": "string (optional, coupon code)"
}
```

**Response (200):**

```json
{
  "orderId": "string (PayPal order ID)",
  "amountUSD": "number (total amount to charge)"
}
```

**Error (400/403):**

```json
{
  "error": "Course not found | You have not purchased this course | Invalid coupon code"
}
```

---

#### 2. **Capture PayPal Order**

- **Path:** `/api/paypal/capture-order`
- **Method:** `POST`
- **Auth Required:** Yes (User)
- **Description:** Finalize PayPal payment and enroll user in course

**Request:**

```json
{
  "orderId": "string (PayPal order ID)"
}
```

**Response (200):**

```json
{
  "ok": true,
  "courseSlug": "string (course URL slug)"
}
```

---

#### 3. **Create Razorpay Order**

- **Path:** `/api/razorpay/create-order`
- **Method:** `POST`
- **Auth Required:** Yes (User)
- **Description:** Create a Razorpay order for course purchase in INR

**Request:**

```json
{
  "courseId": "ObjectId",
  "couponCode": "string (optional)"
}
```

**Response (200):**

```json
{
  "orderId": "string (Razorpay order ID)",
  "keyId": "string (Razorpay public key)",
  "amountINR": "number (amount in rupees)",
  "amountPaise": "number (amount in paise)",
  "currency": "INR",
  "courseTitle": "string"
}
```

**Error (400):**

```json
{
  "error": "Invalid course | This amount is too small to charge | Razorpay checkout isn't available"
}
```

---

#### 4. **Verify Razorpay Payment**

- **Path:** `/api/razorpay/verify`
- **Method:** `POST`
- **Auth Required:** Yes (User)
- **Description:** Verify Razorpay payment signature and complete purchase

**Request:**

```json
{
  "razorpay_order_id": "string",
  "razorpay_payment_id": "string",
  "razorpay_signature": "string"
}
```

**Response (200):**

```json
{
  "ok": true,
  "courseSlug": "string (course URL slug)"
}
```

---

#### 5. **Validate Coupon**

- **Path:** `/api/coupons/validate`
- **Method:** `POST`
- **Auth Required:** Yes (User)
- **Description:** Validate coupon code and calculate final price

**Request:**

```json
{
  "code": "string (coupon code)",
  "courseId": "ObjectId"
}
```

**Response (200):**

```json
{
  "code": "string",
  "discountType": "percent | fixed | full",
  "discountValue": "number",
  "discountUSD": "number",
  "finalUSD": "number (price after discount)",
  "originalUSD": "number (course price)",
  "platformFeeUSD": "number",
  "platformFeeLabel": "string",
  "totalUSD": "number (final price including platform fee)",
  "free": "boolean (true if no charge)"
}
```

**Error (400):**

```json
{
  "error": "Invalid course | Coupon code is invalid/expired/not applicable"
}
```

---

## Progress & Learning Routes

### Base Path: `/api/progress`

#### 1. **Get Course Progress**

- **Path:** `/api/progress`
- **Method:** `GET`
- **Auth Required:** Yes (User)
- **Query Parameters:**
  - `courseId` (required): ObjectId of the course

**Response (200):**

```json
{
  "completedLessonIds": ["ObjectId array"],
  "lastLessonId": "ObjectId | null",
  "lessonWatch": {
    "lessons": {
      "lessonId": {
        "watchedSec": "number",
        "lastPositionSec": "number"
      }
    }
  }
}
```

---

#### 2. **Record Lesson Progress**

- **Path:** `/api/progress`
- **Method:** `POST`
- **Auth Required:** Yes (User)
- **Description:** Record watch time and mark lessons as complete

**Request:**

```json
{
  "courseId": "ObjectId",
  "lessonId": "ObjectId",
  "watchedSec": "number (cumulative seconds watched) [optional]",
  "lastPositionSec": "number (playhead position for resume) [optional]",
  "complete": "boolean (manual completion flag) [optional]",
  "touchOnly": "boolean (just update lastLessonId, no watch time) [default: false]"
}
```

**Response (200):**

```json
{
  "completedLessonIds": ["ObjectId array"],
  "lastLessonId": "ObjectId | null",
  "completed": "boolean (true if lesson just completed)"
}
```

---

#### 3. **Get Video Access**

- **Path:** `/api/video/[lessonId]`
- **Method:** `GET`
- **Auth Required:** Conditional
  - Public if lesson marked as `isFreePreview` and course is published
  - Authenticated otherwise
- **Description:** Get signed CloudFront URL for video streaming

**Response (302):**

- Redirects to signed CloudFront URL for video playback
- URL is short-lived and unique per request
- Cache headers: `private, no-store`

**Error:**

- 401: Not authenticated (when required)
- 403: Course not purchased
- 404: Lesson or video not found

---

## Certificate Routes

### Base Path: `/api/certificates`

#### 1. **Get User Certificates**

- **Path:** `/api/certificates`
- **Method:** `GET`
- **Auth Required:** Yes (User)
- **Description:** Retrieve all certificates earned by the user

**Response (200):**

```json
{
  "certificates": [
    {
      "_id": "ObjectId",
      "userId": "ObjectId",
      "courseId": "ObjectId",
      "course": {
        "title": "string",
        "slug": "string",
        "level": "string"
      },
      "status": "pending | issued | rejected",
      "issuedAt": "ISO 8601 date | null",
      "createdAt": "ISO 8601 date"
    }
  ]
}
```

---

#### 2. **Request Certificate**

- **Path:** `/api/certificates`
- **Method:** `POST`
- **Auth Required:** Yes (User)
- **Description:** Request certificate after completing course
- **Requirements:**
  - Course must be purchased with "completed" status
  - All lessons must be completed (100%)
  - User must have a profile photo uploaded

**Request:**

```json
{
  "courseId": "ObjectId"
}
```

**Response (201):**

```json
{
  "certificate": {
    "_id": "ObjectId",
    "userId": "ObjectId",
    "courseId": "ObjectId",
    "status": "pending",
    "createdAt": "ISO 8601 date"
  }
}
```

**Error (400/403/409):**

```json
{
  "error": "Please upload a profile photo | Complete all lessons before requesting | Certificate already requested | You have not purchased this course"
}
```

---

## Review Routes

### Base Path: `/api/reviews`

#### 1. **Submit Course Review**

- **Path:** `/api/reviews`
- **Method:** `POST`
- **Auth Required:** Yes (User)
- **Description:** Leave a review for a purchased course
- **Requirements:**
  - Course must be purchased and marked as "completed"
  - Must have completed at least 50% of the course

**Request:**

```json
{
  "courseId": "ObjectId",
  "rating": "number (1-5, integer)",
  "comment": "string (max 2000 chars) [optional]"
}
```

**Response (201):**

```json
{
  "review": {
    "_id": "ObjectId",
    "userId": "ObjectId",
    "courseId": "ObjectId",
    "rating": "number",
    "comment": "string",
    "status": "pending",
    "createdAt": "ISO 8601 date"
  }
}
```

**Error (400/403):**

```json
{
  "error": "Invalid course | You have not purchased this course | Reach 50% of the course before leaving a review"
}
```

---

## Support Routes

### Base Path: `/api/support`

#### 1. **Get Support Tickets**

- **Path:** `/api/support/tickets`
- **Method:** `GET`
- **Auth Required:** Yes (User)
- **Description:** Retrieve all support tickets for the current user

**Response (200):**

```json
{
  "tickets": [
    {
      "_id": "ObjectId",
      "userId": "ObjectId",
      "subject": "string",
      "category": "technical | billing | content | other",
      "status": "open | pending | resolved | closed",
      "messages": [
        {
          "authorId": "ObjectId",
          "authorRole": "student | admin",
          "body": "string",
          "createdAt": "ISO 8601 date"
        }
      ],
      "createdAt": "ISO 8601 date",
      "updatedAt": "ISO 8601 date"
    }
  ]
}
```

---

#### 2. **Create Support Ticket**

- **Path:** `/api/support/tickets`
- **Method:** `POST`
- **Auth Required:** Yes (User)
- **Description:** Create a new support ticket

**Request:**

```json
{
  "subject": "string (3-160 chars)",
  "category": "technical | billing | content | other [default: other]",
  "body": "string (5-5000 chars)"
}
```

**Response (201):**

```json
{
  "ticket": {
    "_id": "ObjectId",
    "userId": "ObjectId",
    "subject": "string",
    "category": "string",
    "status": "open",
    "messages": [
      {
        "authorId": "ObjectId",
        "authorRole": "student",
        "body": "string",
        "createdAt": "ISO 8601 date"
      }
    ],
    "createdAt": "ISO 8601 date"
  }
}
```

---

#### 3. **Get Admin Support Tickets** _(Admin)_

- **Path:** `/api/admin/support`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)
- **Query Parameters:**
  - `status` (optional): Filter by status
  - `category` (optional): Filter by category
  - `q` (optional): Search in subject line

**Response (200):**

```json
{
  "tickets": [
    {
      "_id": "ObjectId",
      "subject": "string",
      "category": "string",
      "status": "string",
      "user": {
        "name": "string",
        "email": "string"
      },
      "updatedAt": "ISO 8601 date"
    }
  ]
}
```

---

#### 4. **Submit Contact Form**

- **Path:** `/api/contact`
- **Method:** `POST`
- **Auth Required:** No
- **Description:** Submit general contact form (public route)

**Request:**

```json
{
  "name": "string (2-100 chars)",
  "email": "string (valid email)",
  "phone": "string (6-30 chars)",
  "message": "string (max 5000 chars) [optional]",
  "recaptchaToken": "string (reCAPTCHA v3 token)"
}
```

**Response (201):**

```json
{
  "ok": true
}
```

**Error (400):**

```json
{
  "error": "We couldn't verify that you're human | Name is too short | Invalid email | Invalid input"
}
```

---

## Admin Routes

### Base Path: `/api/admin`

#### 1. **Admin Settings**

- **Path:** `/api/admin/settings`
- **Method:** `GET`, `PATCH`
- **Auth Required:** Yes (Admin)

**GET Response (200):**

```json
{
  "settings": {
    "_id": "ObjectId",
    "schoolName": "string",
    "supportEmail": "string",
    "supportPhone": "string",
    "whatsappCommunityUrl": "string",
    "instagramUrl": "string",
    "facebookUrl": "string",
    "youtubeUrl": "string",
    "certificateSignatoryName": "string",
    "certificateSignatoryTitle": "string",
    "platformFeeType": "none | percent | fixed",
    "platformFeeValue": "number",
    "platformFeeLabel": "string",
    "usdToInrRate": "number"
  }
}
```

**PATCH Request:**

```json
{
  "schoolName": "string [optional]",
  "supportEmail": "string [optional]",
  "supportPhone": "string [optional]",
  "whatsappCommunityUrl": "string [optional]",
  "instagramUrl": "string [optional]",
  "facebookUrl": "string [optional]",
  "youtubeUrl": "string [optional]",
  "certificateSignatoryName": "string [optional]",
  "certificateSignatoryTitle": "string [optional]",
  "platformFeeType": "none | percent | fixed [optional]",
  "platformFeeValue": "number [optional]",
  "platformFeeLabel": "string [optional]",
  "usdToInrRate": "number [optional]"
}
```

---

#### 2. **Announcements**

- **Path:** `/api/admin/announcements`
- **Method:** `GET`, `POST`
- **Auth Required:** Yes (Admin)

**GET Response (200):**

```json
{
  "announcements": [
    {
      "_id": "ObjectId",
      "title": "string",
      "body": "string",
      "audience": "string (all | teachers | students)",
      "pinned": "boolean",
      "createdBy": "ObjectId",
      "createdAt": "ISO 8601 date"
    }
  ]
}
```

**POST Request:**

```json
{
  "title": "string (2-200 chars)",
  "body": "string (2-10000 chars)",
  "audience": "string [default: all]",
  "pinned": "boolean [default: false]"
}
```

**POST Response (201):**

```json
{
  "announcement": { ...announcement object }
}
```

---

#### 3. **Coupons**

- **Path:** `/api/admin/coupons`
- **Method:** `GET`, `POST`
- **Auth Required:** Yes (Admin)

**GET Response (200):**

```json
{
  "coupons": [
    {
      "_id": "ObjectId",
      "code": "string (uppercase, 2-32 chars)",
      "discountType": "percent | fixed | full",
      "discountValue": "number",
      "courseIds": ["ObjectId array"],
      "maxRedemptions": "number",
      "currentRedemptions": "number",
      "expiresAt": "ISO 8601 date | null",
      "isActive": "boolean",
      "createdAt": "ISO 8601 date"
    }
  ]
}
```

**POST Request:**

```json
{
  "code": "string (2-32 chars, letters/numbers/hyphens)",
  "discountType": "percent | fixed | full",
  "discountValue": "number (>0, <=99 for percent)",
  "courseIds": ["ObjectId array"] [optional, empty = all courses]",
  "maxRedemptions": "number [optional]",
  "expiresAt": "ISO 8601 date string [optional]",
  "isActive": "boolean [default: true]"
}
```

**POST Response (201):**

```json
{
  "coupon": { ...coupon object }
}
```

---

#### 4. **Batches**

- **Path:** `/api/admin/batches`
- **Method:** `GET`, `POST`
- **Auth Required:** Yes (Admin)

**GET Response (200):**

```json
{
  "batches": [
    {
      "_id": "ObjectId",
      "name": "string",
      "courseId": "ObjectId",
      "course": {
        "title": "string",
        "slug": "string"
      },
      "startDate": "ISO 8601 date",
      "endDate": "ISO 8601 date | null",
      "notes": "string",
      "createdAt": "ISO 8601 date"
    }
  ]
}
```

**POST Request:**

```json
{
  "name": "string (1-120 chars)",
  "courseId": "ObjectId",
  "startDate": "ISO 8601 date string",
  "endDate": "ISO 8601 date string [optional]",
  "notes": "string (max 2000 chars) [optional]"
}
```

**DELETE:** `/api/admin/batches/[id]` - Delete a specific batch

---

#### 5. **Teachers**

- **Path:** `/api/admin/teachers`
- **Method:** `GET`, `POST`
- **Auth Required:** Yes (Admin)

**GET Response (200):**

```json
{
  "teachers": [
    {
      "_id": "ObjectId",
      "name": "string",
      "title": "string",
      "bio": "string",
      "specialization": "string",
      "experienceYears": "number | null",
      "isActive": "boolean",
      "imageUrl": "string",
      "order": "number"
    }
  ]
}
```

**POST Request:**

```json
{
  "name": "string (2-120 chars)",
  "title": "string (max 160 chars) [optional]",
  "bio": "string (max 5000 chars) [optional]",
  "specialization": "string (max 200 chars) [optional]",
  "experienceYears": "number (0-100) [optional]",
  "isActive": "boolean [default: true]"
}
```

---

#### 6. **FAQs**

- **Path:** `/api/admin/faqs`
- **Method:** `GET`, `POST`
- **Auth Required:** Yes (Admin)

**GET Response (200):**

```json
{
  "faqs": [
    {
      "_id": "ObjectId",
      "question": "string",
      "answer": "string",
      "order": "number",
      "isPublished": "boolean",
      "createdAt": "ISO 8601 date"
    }
  ]
}
```

**POST Request:**

```json
{
  "question": "string (3-300 chars)",
  "answer": "string (3-5000 chars)",
  "order": "number [optional]",
  "isPublished": "boolean [default: true]"
}
```

---

#### 7. **Reviews (Admin)**

- **Path:** `/api/admin/reviews`
- **Method:** `GET`
- **Auth Required:** Yes (Admin)
- **Description:** Manage and approve user reviews

**Response (200):**

```json
{
  "reviews": [
    {
      "_id": "ObjectId",
      "user": {
        "name": "string",
        "email": "string"
      },
      "course": {
        "title": "string"
      },
      "rating": "number",
      "comment": "string",
      "status": "pending | approved | rejected",
      "createdAt": "ISO 8601 date"
    }
  ]
}
```

---

#### 8. **Media Management**

- **Path:** `/api/admin/media`
- **Method:** `GET`, `POST`
- **Auth Required:** Yes (Admin)

**GET Response (200):**

```json
{
  "folders": ["string array (folder names)"],
  "files": ["string array (file names)"],
  "nextToken": "string | null (for pagination)"
}
```

**GET Query Parameters:**

- `prefix` (optional): Folder path to browse
- `token` (optional): Pagination token

**POST Request:**

```json
{
  "filename": "string",
  "contentType": "video/...  (must be video MIME type)",
  "prefix": "string (folder path)"
}
```

**POST Response (201):**

```json
{
  "uploadUrl": "string (presigned S3 PUT URL)",
  "key": "string (S3 object key)"
}
```

---

## Other Routes

### 1. **Spin the Wheel**

- **Path:** `/api/spin`
- **Method:** `GET`, `POST`
- **Auth Required:** Yes (User)

**GET Response (200):**

```json
{
  "spun": "boolean (has user spun the wheel)",
  "percent": "number | undefined (discount percent if spun)",
  "couponCode": "string | undefined (generated coupon code)"
}
```

**POST Response (200):**

```json
{
  "spun": true,
  "alreadySpun": "boolean (true if this is a repeat claim)",
  "percent": "number (discount percentage 10-30)",
  "couponCode": "string (single-use coupon code)"
}
```

---

### 2. **Session Status**

- **Path:** `/api/auth/session-status`
- **Method:** `GET`
- **Auth Required:** No

---

## Error Handling

All endpoints follow consistent error response format:

**Standard Error Response:**

```json
{
  "error": "string (error message)",
  "reason": "string (optional, error code)"
}
```

**Common HTTP Status Codes:**

- `200` - Success (GET, PATCH)
- `201` - Created (POST)
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing auth)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate resource)
- `500` - Server Error

---

## Authentication

### Authentication Types:

1. **Public Routes** - No authentication required
2. **User Routes** - Requires valid user session (NextAuth)
3. **Admin Routes** - Requires admin role and valid session

### Session Management:

- Single-device enforcement: If a user logs in on a new device while active on another, a takeover code is emailed
- Sessions are managed via NextAuth with secure cookies
- Endpoints verify `session.user.role` for authorization

---

## Rate Limiting & Validation

- **Verification Codes:** 6-digit codes with 60-second resend cooldown
- **Validation:** All inputs validated with Zod schemas
- **File Uploads:** Avatar max 4MB, supported formats: JPEG, PNG, WebP
- **Video Upload:** Only video MIME types allowed, presigned URLs used

---

## Database Models

Key data structures used in API responses:

- **User** - Authentication and profile
- **Course** - Course content with modules and lessons
- **Purchase** - Course enrollment and payment records
- **Progress** - User learning progress and watch time
- **Review** - Course reviews and ratings
- **Certificate** - Issued certificates
- **SupportTicket** - Support tickets and messages
- **Coupon** - Discount codes
- **Batch** - Course batches for group learning
- **Teacher** - Instructor information
- **Announcement** - Platform announcements
- **FaqItem** - FAQ items

---

## Example Usage

### Register and Login Flow:

```bash
# 1. Register
POST /api/auth/register
{ "name": "John", "email": "john@example.com", "password": "pass123" }

# 2. User receives 6-digit code via email

# 3. Verify email
POST /api/auth/verify
{ "email": "john@example.com", "code": "123456" }

# 4. Pre-login check
POST /api/auth/login/precheck
{ "email": "john@example.com", "password": "pass123" }
# Returns: { "status": "ok" }

# 5. Sign in with NextAuth (via auth config)
```

### Course Purchase Flow:

```bash
# 1. Get course pricing and validate coupon (optional)
POST /api/coupons/validate
{ "code": "SAVE10", "courseId": "..." }

# 2. Create payment order
POST /api/paypal/create-order
{ "courseId": "...", "couponCode": "SAVE10" }

# 3. Complete payment via PayPal SDK

# 4. Capture order to finalize purchase
POST /api/paypal/capture-order
{ "orderId": "..." }

# User now has access to course content
```

### Learning Flow:

```bash
# 1. Get course progress
GET /api/progress?courseId=...

# 2. Get video URL (redirects to signed CloudFront URL)
GET /api/video/[lessonId]

# 3. Record watch time
POST /api/progress
{ "courseId": "...", "lessonId": "...", "watchedSec": 600 }

# 4. Request certificate after 100% completion
POST /api/certificates
{ "courseId": "..." }

# 5. Submit review after 50% completion
POST /api/reviews
{ "courseId": "...", "rating": 5, "comment": "Great course!" }
```

---

## API Health & Status

All endpoints return `5xx` errors for server-side issues. Check error messages for detailed information. For persistent issues, contact support.

---

**Last Updated:** 2026-08-18
**API Version:** 1.0
**Framework:** Next.js 16 with NextAuth
