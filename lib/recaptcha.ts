/**
 * Google reCAPTCHA v3 — invisible spam scoring for the public contact form.
 *
 * v3 never challenges the visitor: the browser gets a one-time token, and this
 * module asks Google to score it 0.0 (almost certainly a bot) to 1.0 (almost
 * certainly human). The keys are intentionally hardcoded rather than read from
 * the environment, per the client's instruction.
 *
 * The site key is public by design — it is embedded in the page. The secret is
 * NOT exported, so it cannot be imported into a client component and leak into
 * the browser bundle.
 */

export const RECAPTCHA_SITE_KEY = "6LcGDGotAAAAAOnCH2GP68L8iOe6yjqi-SVWbE8t";

const RECAPTCHA_SECRET_KEY = "6LcGDGotAAAAALq2ks-53GqUvHY8MeNmMY_gTfvm";

const VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";

/** Google's own recommended threshold for "probably human". */
export const RECAPTCHA_MIN_SCORE = 0.5;

type SiteVerifyResponse = {
  success?: boolean;
  score?: number;
  action?: string;
  "error-codes"?: string[];
};

export type RecaptchaResult =
  | { ok: true; score: number }
  | { ok: false; reason: string };

/**
 * Verify a v3 token server-side. Confirms the token is valid, was produced for
 * `expectedAction` (so a token minted elsewhere on the site cannot be replayed
 * here), and scored above the threshold.
 *
 * Fails closed: a network error or unparseable response is treated as a
 * failure, never as a pass. The `reason` is for server logs only — never show
 * it to the visitor, since it leaks the score and threshold to spammers.
 */
export async function verifyRecaptcha(
  token: string,
  expectedAction: string
): Promise<RecaptchaResult> {
  let data: SiteVerifyResponse;
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: RECAPTCHA_SECRET_KEY,
        response: token,
      }).toString(),
      cache: "no-store",
    });
    data = (await res.json()) as SiteVerifyResponse;
  } catch (err) {
    return { ok: false, reason: `siteverify request failed: ${String(err)}` };
  }

  if (!data.success) {
    const codes = data["error-codes"]?.join(", ") ?? "unknown";
    return { ok: false, reason: `token rejected (${codes})` };
  }

  if (data.action !== expectedAction) {
    return {
      ok: false,
      reason: `action mismatch: expected "${expectedAction}", got "${data.action}"`,
    };
  }

  const score = data.score ?? 0;
  if (score < RECAPTCHA_MIN_SCORE) {
    return { ok: false, reason: `score ${score} below ${RECAPTCHA_MIN_SCORE}` };
  }

  return { ok: true, score };
}
