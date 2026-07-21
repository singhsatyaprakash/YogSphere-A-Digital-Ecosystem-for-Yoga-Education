import { Resend } from "resend";

/**
 * Central transactional-email helper (Resend).
 * Env: RESEND_API_KEY, RESEND_EMAIL (from address), RESEND_FROM_NAME.
 */
const apiKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.RESEND_EMAIL;
const fromName = process.env.RESEND_FROM_NAME || "Hari Om";

const resend = apiKey ? new Resend(apiKey) : null;

function fromHeader() {
  return fromEmail ? `${fromName} <${fromEmail}>` : undefined;
}

const PLUM = "#734875";
const GOLD = "#c89b3c";

function codeEmailHtml(heading: string, intro: string, code: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f6f2f0;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f2f0;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(15,20,35,0.06);">
            <tr>
              <td style="background:${PLUM};padding:28px 32px;">
                <div style="color:#ffffff;font-size:20px;font-weight:600;letter-spacing:0.3px;">Hari Om Online</div>
                <div style="color:#e9dcea;font-size:13px;margin-top:2px;">Yoga Vidya School</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 8px;font-size:20px;color:#2c2230;font-weight:600;">${heading}</h1>
                <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#6b6270;">
                  ${intro}
                </p>
                <div style="text-align:center;margin:0 0 24px;">
                  <div style="display:inline-block;background:#f2e9f3;border:1px solid #e3d3e4;border-radius:12px;padding:16px 28px;font-size:32px;font-weight:700;letter-spacing:10px;color:${PLUM};">
                    ${code}
                  </div>
                </div>
                <p style="margin:0 0 4px;font-size:13px;line-height:1.6;color:#6b6270;">
                  This code expires in <strong>10 minutes</strong>. If you didn't request it, you can safely ignore this email.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 28px;border-top:1px solid #f0eaf0;">
                <p style="margin:0;font-size:12px;color:#a49aa8;">
                  Hari Om Yoga Vidya School · <span style="color:${GOLD};">Hari Om</span> 🙏
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/** Low-level send. Throws if Resend isn't configured or the send fails. */
async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  if (!resend) {
    throw new Error("RESEND_API_KEY is not set");
  }
  const from = fromHeader();
  if (!from) {
    throw new Error("RESEND_EMAIL is not set");
  }

  const { error } = await resend.emails.send({
    from,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
  });

  if (error) {
    throw new Error(`Resend failed: ${error.message}`);
  }
}

/** Send a code email. Throws if Resend isn't configured or the send fails. */
async function sendCodeEmail(opts: {
  to: string;
  subject: string;
  heading: string;
  intro: string;
  code: string;
  text: string;
}) {
  await sendEmail({
    to: opts.to,
    subject: opts.subject,
    html: codeEmailHtml(opts.heading, opts.intro, opts.code),
    text: opts.text,
  });
}

/** Send the 6-digit email-verification code. */
export async function sendVerificationEmail(to: string, code: string) {
  await sendCodeEmail({
    to,
    subject: `Your Hari Om verification code: ${code}`,
    heading: "Verify your email",
    intro:
      "Namaste! Use the code below to confirm your email address and activate your account.",
    code,
    text: `Your Hari Om verification code is ${code}. It expires in 10 minutes.`,
  });
}

/** Send the 6-digit password-reset code. */
export async function sendPasswordResetEmail(to: string, code: string) {
  await sendCodeEmail({
    to,
    subject: `Your Hari Om password reset code: ${code}`,
    heading: "Reset your password",
    intro:
      "We received a request to reset your password. Use the code below to set a new one.",
    code,
    text: `Your Hari Om password reset code is ${code}. It expires in 10 minutes.`,
  });
}

/** Send the 6-digit code that authorizes signing out another device. */
export async function sendDeviceTakeoverEmail(to: string, code: string) {
  await sendCodeEmail({
    to,
    subject: `Your Hari Om sign-in code: ${code}`,
    heading: "Sign in on a new device",
    intro:
      "Your account is currently signed in on another device. Use the code below to sign out that device and continue here. If this wasn't you, change your password.",
    code,
    text: `Your Hari Om sign-in code is ${code}. It signs out your other device and expires in 10 minutes. If this wasn't you, change your password.`,
  });
}

/** Send the 6-digit code that confirms a contact-form submitter's email. */
export async function sendContactCodeEmail(to: string, code: string) {
  await sendCodeEmail({
    to,
    subject: `Your Hari Om contact code: ${code}`,
    heading: "Confirm your email",
    intro:
      "Namaste! Use the code below to confirm your email address and send us your message.",
    code,
    text: `Your Hari Om contact verification code is ${code}. It expires in 10 minutes.`,
  });
}

function usd(amount: number) {
  return `$${new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function purchaseEmailHtml(opts: {
  name: string;
  courseTitle: string;
  amountUSD: number;
  courseUrl: string;
}) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f6f2f0;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f2f0;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(15,20,35,0.06);">
            <tr>
              <td style="background:${PLUM};padding:28px 32px;">
                <div style="color:#ffffff;font-size:20px;font-weight:600;letter-spacing:0.3px;">Hari Om Online</div>
                <div style="color:#e9dcea;font-size:13px;margin-top:2px;">Yoga Vidya School</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 8px;font-size:20px;color:#2c2230;font-weight:600;">You're enrolled! 🎉</h1>
                <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#6b6270;">
                  Namaste ${opts.name}, thank you for your purchase. Your enrollment is confirmed and your course is ready.
                </p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf7fb;border:1px solid #efe6f0;border-radius:12px;margin:0 0 24px;">
                  <tr>
                    <td style="padding:16px 18px;">
                      <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.5px;color:#a49aa8;margin-bottom:4px;">Course</div>
                      <div style="font-size:15px;font-weight:600;color:#2c2230;margin-bottom:12px;">${opts.courseTitle}</div>
                      <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.5px;color:#a49aa8;margin-bottom:4px;">Amount paid</div>
                      <div style="font-size:15px;font-weight:600;color:${PLUM};">${usd(opts.amountUSD)}</div>
                    </td>
                  </tr>
                </table>
                <div style="text-align:center;margin:0 0 8px;">
                  <a href="${opts.courseUrl}" style="display:inline-block;background:${PLUM};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 28px;border-radius:9px;">
                    Start learning
                  </a>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 28px;border-top:1px solid #f0eaf0;">
                <p style="margin:0;font-size:12px;color:#a49aa8;">
                  Hari Om Yoga Vidya School · <span style="color:${GOLD};">Hari Om</span> 🙏
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function ticketReplyEmailHtml(opts: {
  name: string;
  subject: string;
  replyPreview: string;
  ticketUrl: string;
}) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f6f2f0;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f2f0;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(15,20,35,0.06);">
            <tr>
              <td style="background:${PLUM};padding:28px 32px;">
                <div style="color:#ffffff;font-size:20px;font-weight:600;letter-spacing:0.3px;">Hari Om Online</div>
                <div style="color:#e9dcea;font-size:13px;margin-top:2px;">Yoga Vidya School</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 8px;font-size:20px;color:#2c2230;font-weight:600;">Our team replied to your ticket</h1>
                <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#6b6270;">
                  Namaste ${opts.name}, there's a new reply on your support ticket <strong>"${opts.subject}"</strong>.
                </p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf7fb;border:1px solid #efe6f0;border-radius:12px;margin:0 0 24px;">
                  <tr>
                    <td style="padding:16px 18px;">
                      <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.5px;color:#a49aa8;margin-bottom:6px;">Reply</div>
                      <div style="font-size:14px;line-height:1.6;color:#2c2230;white-space:pre-line;">${opts.replyPreview}</div>
                    </td>
                  </tr>
                </table>
                <div style="text-align:center;margin:0 0 8px;">
                  <a href="${opts.ticketUrl}" style="display:inline-block;background:${PLUM};color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 28px;border-radius:9px;">
                    View &amp; reply
                  </a>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 28px;border-top:1px solid #f0eaf0;">
                <p style="margin:0;font-size:12px;color:#a49aa8;">
                  Hari Om Yoga Vidya School · <span style="color:${GOLD};">Hari Om</span> 🙏
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Notify a student that an admin replied to their support ticket. Throws if
 * Resend isn't configured or the send fails — callers should treat email as
 * best-effort and not block the reply on it.
 */
export async function sendTicketReplyEmail(
  to: string,
  opts: { name?: string | null; subject: string; replyPreview: string; ticketUrl: string }
) {
  const name = opts.name?.trim() || "Yogi";
  const preview =
    opts.replyPreview.length > 400
      ? `${opts.replyPreview.slice(0, 400)}…`
      : opts.replyPreview;
  await sendEmail({
    to,
    subject: `Re: ${opts.subject} — Hari Om Support`,
    html: ticketReplyEmailHtml({
      name,
      subject: opts.subject,
      replyPreview: preview,
      ticketUrl: opts.ticketUrl,
    }),
    text: `Namaste ${name}, our team replied to your support ticket "${opts.subject}":\n\n${preview}\n\nView & reply: ${opts.ticketUrl}`,
  });
}

/**
 * Confirm a completed course purchase / enrollment. Throws if Resend isn't
 * configured or the send fails — callers should treat email as best-effort and
 * not block the purchase on it.
 */
export async function sendPurchaseConfirmationEmail(
  to: string,
  opts: { name?: string | null; courseTitle: string; amountUSD: number; courseUrl: string }
) {
  const name = opts.name?.trim() || "Yogi";
  await sendEmail({
    to,
    subject: `You're enrolled in ${opts.courseTitle} — Hari Om Online`,
    html: purchaseEmailHtml({
      name,
      courseTitle: opts.courseTitle,
      amountUSD: opts.amountUSD,
      courseUrl: opts.courseUrl,
    }),
    text: `Namaste ${name}, your enrollment in "${opts.courseTitle}" is confirmed. Amount paid: ${usd(
      opts.amountUSD
    )}. Start learning: ${opts.courseUrl}`,
  });
}

/** Escape user-supplied text before interpolating it into notification HTML. */
function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function contactNotificationEmailHtml(opts: {
  name: string;
  email: string;
  phone: string;
  message: string;
}) {
  const message = opts.message.trim()
    ? escapeHtml(opts.message)
    : "<em style=\"color:#a49aa8;\">(no message)</em>";
  const row = (label: string, value: string) => `
                  <tr>
                    <td style="padding:10px 18px;border-bottom:1px solid #efe6f0;">
                      <div style="font-size:12px;text-transform:uppercase;letter-spacing:0.5px;color:#a49aa8;margin-bottom:4px;">${label}</div>
                      <div style="font-size:14px;color:#2c2230;white-space:pre-line;">${value}</div>
                    </td>
                  </tr>`;
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#f6f2f0;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f2f0;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 12px rgba(15,20,35,0.06);">
            <tr>
              <td style="background:${PLUM};padding:28px 32px;">
                <div style="color:#ffffff;font-size:20px;font-weight:600;letter-spacing:0.3px;">Hari Om Online</div>
                <div style="color:#e9dcea;font-size:13px;margin-top:2px;">Yoga Vidya School</div>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <h1 style="margin:0 0 8px;font-size:20px;color:#2c2230;font-weight:600;">New contact form submission</h1>
                <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#6b6270;">
                  Someone reached out through the website contact form. Their email has been verified.
                </p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#faf7fb;border:1px solid #efe6f0;border-radius:12px;margin:0 0 8px;">
                  ${row("Name", escapeHtml(opts.name))}
                  ${row("Email", escapeHtml(opts.email))}
                  ${row("Phone", escapeHtml(opts.phone))}
                  ${row("Message", message)}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 28px;border-top:1px solid #f0eaf0;">
                <p style="margin:0;font-size:12px;color:#a49aa8;">
                  Hari Om Yoga Vidya School · <span style="color:${GOLD};">Hari Om</span> 🙏
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Notify the site's contact inbox of a new (email-verified) contact-form
 * submission. Recipient is `CONTACT_NOTIFICATION_EMAIL`. Throws if that or
 * Resend is unconfigured — callers treat email as best-effort and must not
 * block saving the submission on it.
 */
export async function sendContactNotificationEmail(opts: {
  name: string;
  email: string;
  phone: string;
  message: string;
}) {
  const to = process.env.CONTACT_NOTIFICATION_EMAIL;
  if (!to) {
    throw new Error("CONTACT_NOTIFICATION_EMAIL is not set");
  }
  const message = opts.message.trim() || "(no message)";
  await sendEmail({
    to,
    subject: `New contact submission from ${opts.name}`,
    html: contactNotificationEmailHtml(opts),
    text: `New contact form submission (email verified):\n\nName: ${opts.name}\nEmail: ${opts.email}\nPhone: ${opts.phone}\nMessage: ${message}`,
  });
}
