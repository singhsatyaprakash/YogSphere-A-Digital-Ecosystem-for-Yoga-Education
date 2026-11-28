# Course Payment Workflow

This document describes the payment and enrollment flow implemented in this
repository: a student buys one published course, pays with PayPal or Razorpay,
and receives access after the server verifies the payment.

It documents current behavior, including the distinction between payment
records in MongoDB and funds held by the payment providers. It is not a
settlement, accounting, or refund-reconciliation report.

## 1. At a glance

```text
Public course page
  └─ Logged-in student opens checkout
       ├─ (Optional) Validate coupon
       ├─ PayPal
       │    ├─ Server recalculates price and creates Purchase(status=created)
       │    ├─ Server creates PayPal order
       │    ├─ Student approves; server captures and verifies the order
       │    └─ Purchase becomes completed
       └─ Razorpay
            ├─ Server recalculates price and converts USD to INR
            ├─ Server creates Purchase(status=created) and Razorpay order
            ├─ Student pays in Razorpay Checkout
            └─ Server verifies signature and captured amount; Purchase becomes completed
                 └─ Completed Purchase grants course access
```

The browser never decides the authoritative price or grants access. Both
payment providers use the same server-side quote function, and course ownership
is derived from a `Purchase` whose status is `completed`.

## 2. Main components

| Responsibility | Code |
|---|---|
| Public course page, login state, buy box and Razorpay availability | `app/courses/[slug]/page.tsx` |
| Checkout UI, coupon UI, displayed total, payment method selector | `components/checkout/CourseCheckout.tsx` |
| PayPal browser button and approval callback | `components/checkout/PayPalPayButton.tsx` |
| Razorpay Checkout widget and callback | `components/checkout/RazorpayPayButton.tsx` |
| Shared server-side course/coupon/fee pricing | `lib/pricing.ts`, `lib/coupons.ts` |
| PayPal REST API integration | `lib/paypal.ts` |
| Razorpay REST API, signature verification, payment lookup | `lib/razorpay.ts` |
| Purchase persistence and ownership helper | `models/Purchase.ts` |
| School fee and USD-to-INR settings | `models/Settings.ts`, `app/admin/settings/page.tsx` |
| Payment creation and verification routes | `app/api/paypal/`, `app/api/razorpay/` |
| Student purchase history and admin transaction view | `app/app/courses/page.tsx`, `app/admin/payments/page.tsx` |
| Protected lesson video access | `app/api/video/[lessonId]/route.ts` |

## 3. Student flow, step by step

### 3.1 Open a course and sign in

1. The student opens `/courses/[slug]`. The server loads a published course
   from MongoDB, including its USD price and curriculum.
2. The page checks for a completed purchase for the signed-in user and course.
   If one exists, the buy box becomes a **Start Learning** link instead of
   checkout.
3. If the student is not signed in, the page offers login or account creation.
   The callback points back to the public course page; the student can then
   start checkout there.
4. Checkout is shown to a signed-in student who does not already own the
   course. Payment API routes independently require an authenticated user.

The public page offers Razorpay only when all three conditions are met:

- `NEXT_PUBLIC_RAZORPAY_KEY_ID` is set;
- `RAZORPAY_SECRET_KEY` is set on the server; and
- Admin → Settings has a positive `usdToInrRate`.

PayPal's browser button is shown when `NEXT_PUBLIC_PAYPAL_CLIENT_ID` is set.
The PayPal API also needs the server-only `PAYPAL_CLIENT_ID` and
`PAYPAL_CLIENT_SECRET`.

If both gateway options are enabled, the student chooses one. If neither is
configured, the buy box explains that online payment is unavailable. There is
one current UI edge case: the checkout initially selects PayPal. If PayPal is
not configured but Razorpay is, the Razorpay selector is hidden and the
PayPal component shows its configuration warning instead of automatically
selecting Razorpay. Configure PayPal as well or account for this limitation
until the checkout selection behavior is corrected.

### 3.2 Optional coupon validation

When a student applies a code, the browser sends
`POST /api/coupons/validate` with `code` and `courseId`. The server:

1. Requires a signed-in user.
2. Loads the published course and the coupon from MongoDB.
3. Checks that the coupon is active, not expired, within its redemption cap,
   and valid for this course (if it is course-scoped).
4. Calculates the discount from the database course price.
5. Calculates the configured platform fee on the post-discount amount and
   returns the figures for display.

Coupon types are percentage, fixed amount, and `full` (100% off). A regular
percentage/fixed discount cannot reduce the gateway charge below **USD 0.50**.
A `full` coupon is a separate no-payment enrollment path: it waives the
platform fee too and does not create a gateway order.

Coupon validation is only a preview. Both gateway order endpoints validate the
code again when checkout starts, so a coupon that expires or reaches its limit
between preview and payment is rejected. The browser never submits an
authoritative discount or total.

### 3.3 Server-side quote and order creation

When the student clicks PayPal or Razorpay, the browser submits the course ID
and optional coupon code. It does **not** submit a trusted amount.

`quoteCheckout()` in `lib/pricing.ts` performs the shared checks:

- the course ID is a valid MongoDB ObjectId;
- the course exists and is published;
- the signed-in user does not already have a completed purchase for it;
- the course price and coupon discount are re-read/recomputed server-side;
- the configured platform fee is applied to the post-coupon subtotal; and
- the final gateway amount is positive.

The total is rounded to two decimal places in USD. If the quote is valid, the
route first creates a `Purchase` with status `created`, then calls the
appropriate provider to create its order, and saves the provider order ID on
the purchase. Creating the database record first gives the order a durable
internal record and, for PayPal, an idempotency key.

If provider order creation fails after the database record was created, the
record can remain in `created` state without a provider order ID. It is a
pending/incomplete checkout record, not proof that money was received.

### 3.4 PayPal payment and verification

1. `components/checkout/PayPalPayButton.tsx` calls
   `POST /api/paypal/create-order`.
2. The server creates the pending purchase, then `lib/paypal.ts` creates a
   PayPal Orders v2 order with intent `CAPTURE`, the server-computed USD total,
   course description, course ID as `custom_id`, and the purchase ID as
   `PayPal-Request-Id`.
3. PayPal renders its hosted button. The student approves the order in PayPal.
4. On approval, the browser calls `POST /api/paypal/capture-order` with the
   PayPal order ID.
5. The server finds the purchase by both PayPal order ID and the currently
   signed-in user. It asks PayPal to capture the order and checks:
   - PayPal reports `COMPLETED`;
   - the captured amount exactly matches the stored purchase USD amount; and
   - the currency is `USD`.
6. Only after these checks does the server set the purchase to `completed`,
   store the capture ID and payer email, increment the coupon redemption count
   (if used), and attempt to send a confirmation email.
7. The API returns the course slug; the browser navigates to
   `/app/courses/[slug]`.

If the purchase is already completed, a repeated capture request returns
success without capturing again or incrementing coupon usage again.

PayPal uses the sandbox API unless `PAYPAL_ENV=live`. Never expose
`PAYPAL_CLIENT_SECRET` to the browser.

### 3.5 Razorpay payment and verification

1. `components/checkout/RazorpayPayButton.tsx` loads Razorpay's hosted
   Checkout script on demand and calls `POST /api/razorpay/create-order`.
2. The server runs the same USD quote as PayPal. It reads the configured
   exchange-rate snapshot, converts the total to whole rupees with
   `Math.round(totalUSD * usdToInrRate)`, and converts that amount to paise
   (`rupees * 100`). Amounts below ₹1 are rejected.
3. It creates a pending `Purchase` with the USD total, INR total and exchange
   rate, then creates the Razorpay order. The purchase ID is used as the
   Razorpay receipt; course and user IDs are included in order notes.
4. The server returns the public key ID, order ID, integer paise amount and
   currency. The browser opens Razorpay Checkout, prefilled with the student's
   name/email where available.
5. After a successful checkout, Razorpay's browser callback provides order ID,
   payment ID and signature. The browser sends these to
   `POST /api/razorpay/verify`.
6. The server finds the purchase by Razorpay order ID and signed-in user. It
   verifies the HMAC-SHA256 signature using the server-only Razorpay secret,
   fetches the payment directly from Razorpay, and requires:
   - status `captured`;
   - amount equal to the stored INR amount converted back to paise; and
   - currency `INR`.
7. Only then does the server mark the purchase `completed`, save the payment
   ID and payer email, increment coupon redemption (if applicable), and
   attempt the confirmation email.
8. The browser navigates to `/app/courses/[slug]`.

The signature confirms the callback IDs are authentic; the server-side fetch
and amount/status checks confirm that the payment was actually captured for
the expected amount. A repeated verification call for an already-completed
purchase returns success without counting the coupon twice.

### 3.6 Free enrollment paths

There are two distinct no-gateway cases:

- **Full coupon:** `POST /api/coupons/free-enroll` revalidates the coupon and
  confirms it resolves to exactly zero. If the student does not already own
  the course, it creates a completed purchase with `amountUSD: 0`,
  `method: "manual"`, the coupon details, and a zero platform fee. It also
  increments coupon usage and attempts a confirmation email.
- **Temporary testing bypass:** the checkout UI can display a test enrollment
  button when `NEXT_PUBLIC_ALLOW_FREE_ENROLL=true`. Its server route also
  requires `ALLOW_FREE_ENROLL=true`. This bypass writes a completed
  `method: "manual"` purchase without a real gateway payment. Both flags must
  remain disabled in production unless free test enrollment is explicitly
  intended.

## 4. Example: one course purchase

The following values are illustrative; they are not a quote for a currently
published course or a live exchange-rate recommendation.

Assume a published course costs **$49.00**, no coupon is used, and a
**5% platform fee** is configured:

| Calculation | Amount |
|---|---:|
| Course price | $49.00 |
| Coupon discount | $0.00 |
| Platform fee (5% of $49.00) | $2.45 |
| Total stored/charged in canonical USD | **$51.45** |

For Razorpay, if the configured rate were illustratively **₹83.50 per USD**:

```text
$51.45 × 83.50 = ₹4,291.575
Rounded by the application to whole rupees = ₹4,292
Razorpay order amount = 429,200 paise (INR)
```

The PayPal order would be for **USD 51.45**. The Razorpay order would be for
**INR 4,292**. In either case the server compares the provider's final
captured/paid amount to the corresponding amount stored for that purchase
before marking it complete.

## 5. Where payment and balance information is stored

### Application database

MongoDB is connected with the database name `YogSphere` in `lib/db.ts`.
Mongoose's `Purchase` model in `models/Purchase.ts` is the application's
payment/enrollment record. A purchase contains:

| Field | Meaning |
|---|---|
| `userId`, `courseId` | Student and course associated with this checkout |
| `status` | `created`, `completed`, `failed`, or `refunded` |
| `method` | `paypal`, `razorpay`, or `manual` |
| `amountUSD` | Canonical USD checkout total, used in reporting |
| `amountINR`, `fxRate` | Razorpay charge in rupees and the rate used for that purchase |
| `paypalOrderId`, `paypalCaptureId` | PayPal order and captured transaction references |
| `razorpayOrderId`, `razorpayPaymentId` | Razorpay order and payment references |
| `payerEmail` | Payer email returned by the payment provider, when available |
| `couponCode`, `discountUSD` | Coupon audit details |
| `platformFeeUSD` | Platform fee included in the checkout total |
| `createdAt`, `updatedAt` | Mongoose timestamps |

The database stores the application's transaction record and access state. It
does **not** store card numbers, UPI credentials, or the student's bank
account. Payment details are collected and processed by the provider's hosted
checkout.

### Actual funds and balances

**The application does not maintain a wallet, cash balance, escrow, or bank
balance.** PayPal and Razorpay process payments and settle funds to the
merchant's account with the respective provider, under that provider's
settlement schedule and deductions. The application stores references and
amounts so it can confirm enrollment and display transaction history; it does
not move funds from a student to a school bank account itself.

The admin payment screen is not a provider settlement statement. Its
**Revenue This Month** figure sums the `amountUSD` of completed purchases in
the current month. The transaction table displays the newest 200 purchases
and, for Razorpay, shows the recorded INR charged alongside the canonical USD
amount. The figures do not represent provider fees, taxes, bank payout timing,
chargebacks, or an available-to-withdraw balance.

## 6. Purchase states and what they mean

| Stored status | Meaning in the current flow | Grants course access? |
|---|---|---|
| `created` | Checkout record created; payment is not yet verified as complete | No |
| `completed` | Server verified successful capture/payment and saved the result | **Yes** |
| `failed` | Server-side payment verification failed | No |
| `refunded` | Schema/admin reporting supports the label, but the inspected checkout flow has no refund operation | No, because access checks require `completed` |

An abandoned checkout or a provider failure in the browser may leave a record
in `created`; the current browser dismissal/failure handlers do not call an API
to mark it failed. A record in `created` must therefore not be treated as
received revenue.

Payment completion and confirmation email are separate: the email is
best-effort and failure to send it does not undo a verified payment or block
access.

## 7. How enrollment grants access

`Purchase` is also the entitlement record; there is no separate enrollment
table used by checkout.

- `/app/courses` lists courses referenced by the user's completed purchases.
- The public course page checks for a completed purchase and changes the buy
  box to a learning link when found.
- `/app/courses/[slug]` requires a completed purchase for the full course;
  admins bypass the purchase check, and marked free previews can be shown
  without owning the course.
- `/api/video/[lessonId]` checks authentication and completed ownership before
  issuing a short-lived CloudFront signed URL for a paid lesson. A public
  preview on a published course is the exception.

The redirect after payment is a convenience. The server-side completed
purchase check is what actually grants access.

## 8. API routes

| Method and route | Caller | Purpose |
|---|---|---|
| `POST /api/coupons/validate` | Signed-in checkout | Validate a coupon and return preview totals |
| `POST /api/coupons/free-enroll` | Signed-in checkout | Revalidate a full coupon and create a zero-dollar completed purchase |
| `POST /api/paypal/create-order` | PayPal button | Reprice checkout, create pending purchase and PayPal order |
| `POST /api/paypal/capture-order` | PayPal approval callback | Capture, verify amount/currency, complete purchase |
| `POST /api/razorpay/create-order` | Razorpay button | Reprice, convert USD to INR, create pending purchase and Razorpay order |
| `POST /api/razorpay/verify` | Razorpay success callback | Verify signature and fetched captured payment, complete purchase |
| `POST /api/dev/free-enroll` | Test button only | Temporary payment bypass, requiring the server feature flag |

Gateway routes require an authenticated user and bind the provider order to
that user's purchase record. Admin payment listing is rendered by
`app/admin/payments/page.tsx`.

## 9. Configuration and operational notes

Configure provider credentials as server environment variables; do not put
secrets in this document, source control, or `NEXT_PUBLIC_*` variables.

| Variable / setting | Use |
|---|---|
| `NEXT_PUBLIC_PAYPAL_CLIENT_ID` | Loads PayPal buttons in the browser |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET` | Server-side PayPal API authentication |
| `PAYPAL_ENV` | Selects PayPal sandbox unless set to `live` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Public Razorpay key ID used by Checkout |
| `RAZORPAY_SECRET_KEY` | Server-side Razorpay API auth and signature verification |
| Admin → Settings: `usdToInrRate` | Enables Razorpay and snapshots the USD-to-INR conversion rate per purchase |
| Admin → Settings: platform fee type/value/label | Controls the additional checkout line item |
| `NEXT_PUBLIC_APP_URL` | Base URL used when constructing purchase confirmation links |
| `ALLOW_FREE_ENROLL`, `NEXT_PUBLIC_ALLOW_FREE_ENROLL` | Both must be `"true"` to enable the temporary test enrollment UI/path |

Changing the exchange rate affects new Razorpay orders only. Each Razorpay
purchase keeps its own `fxRate` and `amountINR` snapshot for historical
reference.

## 10. Current scope and limitations

- The inspected payment routes implement browser-initiated order creation and
  capture/verification. They do not expose a provider webhook endpoint.
- If Razorpay is configured but PayPal is not, the checkout currently defaults
  to the disabled PayPal option rather than selecting Razorpay automatically;
  see §3.1.
- There is no implemented provider refund API flow, refund reconciliation
  process, or payout/balance dashboard. The `refunded` state exists in the
  purchase schema and admin display, but should not be read as evidence that
  the app has issued a refund.
- The app's completed USD totals are gross recorded checkout totals; they are
  not net settlement amounts after provider fees or other adjustments.
- Payment emails are best-effort; the completed purchase, not email delivery,
  determines access.
- The test free-enrollment bypass creates an access-granting purchase without
  a real payment, so both environment flags must be managed carefully.
