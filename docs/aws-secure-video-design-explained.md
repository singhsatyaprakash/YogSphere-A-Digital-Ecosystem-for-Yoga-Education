# Secure Video Delivery — Explained

> A plain-English walkthrough of the design in `aws-secure-video-design.docx`.
> This explains **what** the system does, **why** each step exists, and **how** it maps to our LMS.

---

## 1. The Problem It Solves

We want students to watch course videos (e.g. `ashtanga/001-introduction.mp4`), but we do **not** want:

- **Hotlinking** — someone embedding our video URL on their own site.
- **URL sharing** — a paying student copying the link into WhatsApp so 50 non-paying people can watch.
- **Direct downloads** — anyone hitting the storage bucket and grabbing the raw file.

The solution is **CloudFront Signed URLs**: every video link is a short-lived, cryptographically signed pass that works for **exactly 120 seconds** and only for **one specific file**. After that window, the link is dead.

---

## 2. The Big Picture

```
  Student's browser                 Our backend                    AWS
  ─────────────────                 ───────────                    ───
        │                                                            
        │  1. "Give me a link for                                   
        │     ashtanga/001-intro.mp4"                               
        │ ──────────────────────────►  ┌──────────────────┐         
        │                              │  Sign the URL     │         
        │                              │  with private key │         
        │                              │  (valid 120s)     │         
        │  2. Signed URL ◄──────────── └──────────────────┘         
        │                                                            
        │  3. Play video (GET signed URL)                           
        │ ─────────────────────────────────────────────►  CloudFront CDN
        │                                                   │ verifies signature
        │                                                   │ + checks expiry
        │  4. Video stream ◄────────────────────────────────┘  (origin bucket)
```

**Key rule:** Direct access to CloudFront is **denied**. The only way in is a valid signed URL, and only our backend (which holds the **private key**) can produce one. CloudFront verifies it using the matching **public key**. This is standard asymmetric (RSA) cryptography — the backend signs, AWS verifies.

---

## 3. How a Signed URL Is Built (Step by Step)

The backend performs 6 steps to turn a file path into a signed URL.

### Step 1 — Resource Mapping
Build the base URL by joining the CloudFront domain and the file path:

```
https://{CLOUDFRONT_DOMAIN}/{FILE_PATH}
e.g. https://d12345abcd.cloudfront.net/ashtanga/001-introduction.mp4
```

### Step 2 — Expiration (TTL)
Take the current Unix epoch time (seconds) and add **120 seconds**. This timestamp is when the link dies.

```
expires = now() + 120
```

### Step 3 — Build the Policy
AWS needs a JSON "policy" that states *what* is allowed and *until when*. It must be exactly:

```json
{
  "Statement": [
    {
      "Resource": "https://{CLOUDFRONT_DOMAIN}/{FILE_PATH}",
      "Condition": {
        "DateLessThan": {
          "AWS:EpochTime": {EXPIRATION_TIMESTAMP}
        }
      }
    }
  ]
}
```

Translation: *"Allow access to this exact resource, but only if the current time is less than the expiration timestamp."*

### Step 4 — Sign It (RSA-SHA1) 🔑
This is the security core. The backend signs the raw JSON string using the **RSA-SHA1** algorithm and a **private key** (`.pem` file).

- Only someone holding the private key can produce a valid signature.
- Change even one byte of the policy (e.g. a different file path or a later expiry) and the signature no longer matches — CloudFront rejects it.

### Step 5 — URL-Safe Base64
The signature is raw binary, so it gets Base64-encoded. But standard Base64 uses `+`, `/`, and `=`, which break URL query strings. So the backend swaps characters:

| Standard | Replace with |
|----------|--------------|
| `+`      | `-`          |
| `/`      | `_`          |
| `=`      | `~`          |

> This is a **CloudFront-specific** convention. Get the mapping wrong and every URL silently fails signature verification.

### Step 6 — Assemble the Final URL
Append three query parameters:

| Parameter     | Meaning                                              |
|---------------|------------------------------------------------------|
| `Expires`     | The epoch timestamp from Step 2.                     |
| `Signature`   | The URL-safe Base64 signature from Step 5.           |
| `Key-Pair-Id` | The **public** key ID so CloudFront knows which key to verify against. |

Final result:

```
https://{CLOUDFRONT_DOMAIN}/{FILE_PATH}?Expires=1712345678&Signature=abc123XYZ...&Key-Pair-Id={KEY_PAIR_ID}
```

---

## 4. Frontend Behavior (Important)

Because the URL is valid for **only 2 minutes**, the frontend must:

- **Request the signed URL at the exact moment** the user opens the video player.
- **Never pre-fetch** links for a list of videos ahead of time — they'll expire before the user clicks, causing playback failures.

In practice: user clicks a lesson → frontend calls our backend API → gets a fresh signed URL → hands it to the video player immediately.

> ⚠️ **Caveat for long videos:** A 120-second TTL only needs to be valid when playback *starts*. Once CloudFront authorizes the initial request, the stream continues even past expiry. But if the player re-requests the file (seeking, quality switch, a resumed session, HLS segment fetches), it may hit an expired URL. If we see mid-video failures, the fix is either a longer TTL or re-issuing URLs on demand. Worth validating during testing.

---

## 5. Reference Implementation (PHP → what we need to port)

The doc ships a sanitized **PHP** reference (from a WordPress plugin — note the `ABSPATH` / `plugin_dir_path` bits). The math is what matters; here's the core logic:

```php
function scv_generate_signed_url( $file_path ) {
    $resource = 'https://' . SCV_CLOUDFRONT_DOMAIN . '/' . ltrim($file_path, '/');
    $expires  = time() + SCV_URL_EXPIRY;                 // now + 120s

    $policy = json_encode([
        'Statement' => [[
            'Resource'  => $resource,
            'Condition' => [ 'DateLessThan' => [ 'AWS:EpochTime' => $expires ] ]
        ]]
    ]);

    openssl_sign($policy, $signature, file_get_contents($private_key_path), OPENSSL_ALGO_SHA1);
    $signature = strtr(base64_encode($signature), '+/=', '-_~');  // URL-safe

    return $resource . '?Expires=' . $expires
                     . '&Signature=' . $signature
                     . '&Key-Pair-Id=' . SCV_KEY_PAIR_ID;
}
```

### Equivalent in our Next.js backend (Node.js sketch)

Our LMS is Next.js, so this becomes an API route / server action. Node's `crypto` module does the signing:

```ts
import crypto from "node:crypto";

const CLOUDFRONT_DOMAIN = process.env.CLOUDFRONT_DOMAIN!;
const KEY_PAIR_ID       = process.env.CLOUDFRONT_KEY_PAIR_ID!;
const PRIVATE_KEY       = process.env.CLOUDFRONT_PRIVATE_KEY!;   // PEM contents
const TTL_SECONDS       = 120;

export function generateSignedUrl(filePath: string): string {
  const resource = `https://${CLOUDFRONT_DOMAIN}/${filePath.replace(/^\/+/, "")}`;
  const expires  = Math.floor(Date.now() / 1000) + TTL_SECONDS;

  const policy = JSON.stringify({
    Statement: [{
      Resource: resource,
      Condition: { DateLessThan: { "AWS:EpochTime": expires } },
    }],
  });

  const signature = crypto
    .createSign("RSA-SHA1")
    .update(policy)
    .sign(PRIVATE_KEY, "base64")
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "~");

  return `${resource}?Expires=${expires}&Signature=${signature}&Key-Pair-Id=${KEY_PAIR_ID}`;
}
```

> AWS's own SDK (`@aws-sdk/cloudfront-signer` → `getSignedUrl`) implements this exact algorithm and is the more maintainable option. The manual version above is useful for understanding what it does under the hood.

---

## 6. Configuration / Secrets Needed at Deployment

These are **not** in the doc (stripped for safety) and must be provisioned as environment variables:

| Value                         | What it is                                          | Sensitivity |
|-------------------------------|-----------------------------------------------------|-------------|
| `CLOUDFRONT_DOMAIN`           | e.g. `d12345abcd.cloudfront.net`                    | Low         |
| `CLOUDFRONT_KEY_PAIR_ID`      | The **public** key ID registered in CloudFront      | Low         |
| `CLOUDFRONT_PRIVATE_KEY`      | The `.pem` **private key** used to sign             | 🔴 **Secret** |

**Never** commit the private key to git or expose it to the browser. Signing happens **only** on the server.

---

## 7. Security Notes & Modernization Ideas

- **RSA-SHA1 is what CloudFront requires** for this signing scheme — it's a fixed AWS format, not a free choice, so SHA1 here is fine (it's a signature over a policy, not a password hash).
- **Signed URLs vs. Signed Cookies:** Signed URLs are per-file (great for one-off video plays). If a page loads many segments (HLS/DASH streaming), **CloudFront Signed Cookies** authorize a whole path with one credential and avoid re-signing every segment. Worth considering if we move to adaptive streaming.
- **Origin lock-down:** The origin bucket must only be reachable *through* CloudFront (via Origin Access Control), otherwise the signing is pointless — people could hit the bucket directly.
- **TTL tuning:** 120s is aggressive (good for anti-sharing). Confirm it doesn't break long-video seeking during QA; extend if needed.

---

## 8. TL;DR

1. Videos live behind CloudFront; direct access is blocked.
2. Frontend asks our backend for a link **only when the player opens**.
3. Backend builds a policy, signs it with a **private key** (RSA-SHA1), makes it URL-safe, and returns a URL valid for **120 seconds**.
4. CloudFront verifies the signature with the matching **public key** and serves the video.
5. Secrets (private key, key-pair ID, domain) are injected via env vars at deploy time — never in the repo.
