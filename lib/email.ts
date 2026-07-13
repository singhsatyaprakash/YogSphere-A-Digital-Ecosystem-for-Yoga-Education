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

function verificationEmailHtml(code: string) {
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
                <h1 style="margin:0 0 8px;font-size:20px;color:#2c2230;font-weight:600;">Verify your email</h1>
                <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#6b6270;">
                  Namaste! Use the code below to confirm your email address and activate your account.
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

/**
 * Send the 6-digit verification code. Throws if Resend isn't configured or the
 * send fails, so callers can surface a real error.
 */
export async function sendVerificationEmail(to: string, code: string) {
  if (!resend) {
    throw new Error("RESEND_API_KEY is not set");
  }
  const from = fromHeader();
  if (!from) {
    throw new Error("RESEND_EMAIL is not set");
  }

  const { error } = await resend.emails.send({
    from,
    to,
    subject: `Your Hari Om verification code: ${code}`,
    html: verificationEmailHtml(code),
    text: `Your Hari Om verification code is ${code}. It expires in 10 minutes.`,
  });

  if (error) {
    throw new Error(`Resend failed: ${error.message}`);
  }
}
