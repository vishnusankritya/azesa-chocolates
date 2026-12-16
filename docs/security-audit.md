# AZESA Chocolates — Security Audit

- **Target:** https://azesa-chocolates.vercel.app (Next.js storefront + admin, Neon Postgres)
- **Date:** 16 December 2026
- **Scope:** public storefront, checkout + payment endpoints, admin auth/APIs, webhooks, headers, dependencies, secrets hygiene
- **Method:** source review, dependency audit (`npm audit`), live header/CORS/validation probes (non-destructive), headless-browser interaction tests

## Summary

| Severity | Found | Fixed in this pass | Remaining |
|---|---|---|---|
| Critical (deps) | 2 | 2 | 0 |
| High (deps) | 9 | 9 | 0 |
| High (app) | 0 | — | 0 |
| Medium (app) | 2 | 2 | 0 |
| Low (app / notes) | 7 | 7 | 0 |
| Moderate (dev-only deps) | 4 | 0 | 4 (dev tooling, not shipped) |

No injection, auth-bypass, secret-leak, or data-exposure issue was found on the live site. Production dependencies audit clean (`npm audit --omit=dev` → 0 vulnerabilities). All six residual items from the first pass were fixed in a second pass (below).

Schema changes for this pass live in `docs/sql/20261216_security_hardening.sql` (applied to local Postgres and to Neon).

## Fixed in this pass

### 1. Vulnerable production dependencies (Critical/High)
`next@16.2.9` (critical: App Router middleware/proxy bypass, Server Actions DoS + SSRF), `sharp@0.34.x` (high: libvips/heif/rsvg CVEs), `zod@4.4.3` (high: memory exhaustion on oversized constrained collections), `@vercel/blob` transitive chain, plus transitive `postcss`, `undici`, `cross-spawn`, `nanoid`, `semver`, `source-map-js`, `baseline-browser-mapping`.

- Upgraded: **next 16.5.2**, **sharp 0.35.6**, **zod 4.6.7**, **@vercel/blob 2.9.0**; `npm audit fix` for transitives; `overrides.zod = $zod` to remove a pinned nested zod 4.1.11 inside `@vercel/cli-config`.
- Result: `npm audit --omit=dev` → **0 vulnerabilities**.

### 2. Checkout stock race / oversell (Medium) — `POST /api/checkout`
Stock was checked before the transaction and then decremented unconditionally inside it, so parallel checkouts could drive stock negative.
- Stock decrement is now guarded and atomic: `UPDATE … SET stock = stock - units WHERE id = ? AND stock >= units RETURNING id`; an empty result aborts the transaction and returns `409 One of your items just sold out…`.

### 3. Payment status endpoints unauthenticated AND unchecked (Medium)
`GET /api/payments/phonepe/status/[orderId]` and `/api/payments/upipay/status/[orderId]` accepted any string, had no rate limit, and marked an order paid on provider status alone.
- Added UUID validation (400), rate limit 30/min/IP (429), order lookup (404), **amount match** (PhonePe amount must equal `order.amount * 100` paise; UPIPay accepts rupees or paise), and payment-method match — an order is only marked paid when the provider confirms the same amount and the order used that flow.

### 4. CSRF/same-origin gaps (Low)
- `POST /api/admin/logout` now enforces same-origin (cross-site logout blocked, 403).
- `POST /api/chatbot` now enforces same-origin and caps the body at 16 KB (413).
- Payment webhooks cap the body at 64 KB (413).

### 5. Security headers & caching (Low)
- `X-Powered-By: Next.js` removed (`poweredByHeader: false`).
- CSP tightened: `script-src 'self' 'unsafe-inline'` (removed `'unsafe-eval'`, verified storefront + admin hydrate and run correctly without it).
- `/api/admin/*` responses are served `Cache-Control: no-store` (admin data carries customer PII).

### 6. Rate-limiter memory hygiene (Low)
`rateLimit()` now sweeps expired buckets when the map grows beyond 5k keys, so a flood of distinct keys cannot grow memory unbounded.

## Verified as already solid

- **Auth:** HMAC-SHA256 signed session, `timingSafeEqual` comparisons, 7-day expiry enforced server-side, bcrypt admin password with constant-time email compare, generic `Invalid credentials` (no user enumeration), login rate limit 10/min (verified 401×10 then 429 both locally and in production), `HttpOnly` + `SameSite=Lax` cookie, `Secure` only over HTTPS, `ADMIN_BYPASS` never honoured in production, all `/api/admin/*` routes return 401 without a session (verified live).
- **Checkout integrity:** prices, packs, promo (`AZESA10`) and delivery (₹500+ free / ₹79) are resolved server-side; tampered pack labels, unknown/hidden products, qty ≤ 0, qty > 99, huge bodies (413), cross-origin POSTs (403) are all rejected; hidden SKUs are not purchasable (`holi-edition-white` → 400) and not exposed (`/api/products/holi-edition-white` → 404).
- **CORS:** no `Access-Control-Allow-Origin` on API responses; cross-origin checkout rejected with 403.
- **Webhooks:** PhonePe requires SHA-256 webhook credential (unset ⇒ 401, never open); UPIPay verifies signature via SDK; Razorpay checks HMAC before parsing.
- **Headers (live):** HSTS 2 years + preload, CSP, `X-Frame-Options: SAMEORIGIN`, `frame-ancestors 'self'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geo/payment disabled), no `X-Powered-By`.
- **Uploads:** admin-only + same-origin + 30/min rate limit + MIME allow-list + 5 MB cap, re-encoded through sharp to WebP (GIF passes through), randomised blob name.
- **Secrets:** only `.env.example` is tracked; no keys/URLs in git history or client JS bundles (grep of shipped bundles for secret names → 0 hits); no sensitive paths exposed (`/.env`, `/.git/config`, `/package.json`, `/debug` → 404).
- **Injection/XSS:** all queries via Drizzle parameterised SQL; no raw HTML from user/DB data (the only `dangerouslySetInnerHTML` is compile-time static copy); admin inputs rendered as React text; search is client-side.

## Second pass — residual items fixed

1. **Shared rate limiting (was: per-instance, bypassable across serverless cold starts).** Added a `rate_limits` table (applied to local Postgres and Neon) and `src/lib/rate-limit.ts`: every limited route (admin login 10/min, checkout 10/min, upload 30/min, chatbot 30/min, payment status 30/min) now takes an in-memory verdict **and** a Postgres fixed-window upsert keyed by IP. Verified by pre-seeding a DB bucket at count 11 with a fresh in-memory bucket → `429`, and by observing shared `rate_limits` rows after normal traffic. Fails open to the in-memory verdict if the DB is unavailable; stale buckets are swept opportunistically.
2. **Session revocation on password rotation.** The session signing key is now `HMAC(SESSION_SECRET, sha256(ADMIN_PASSWORD_HASH || ADMIN_PASSWORD)[:16])` instead of `SESSION_SECRET` alone — changing the admin password immediately invalidates every existing session (existing cookies were invalidated by this deploy; a fresh login was verified).
3. **Webhook amount cross-check + state guard.** PhonePe, UPIPay and Razorpay webhooks now refuse to flip an order to paid unless the report is for a **pending** order *and* the captured amount equals `order.amount × 100` (paise); they return `recorded:false, outcome:"amount_mismatch" | "already_<status>"` instead of trusting the event. Replays are no-ops.
4. **Upload content sniffing.** `/api/admin/products/upload` no longer trusts the client `Content-Type`: bytes are decoded with sharp (`metadata()`, `limitInputPixels: 40MP`) and only real PNG/JPEG/WebP/AVIF/HEIF/GIF images are accepted; the detected format decides GIF pass-through. Verified: text bytes labelled `image/png` → `400 File is not a supported image`; a real PNG → `201` WebP.
5. **Checkout idempotency.** New `orders.client_ref` (+ unique partial index) and optional `idempotencyKey` (UUID) on `/api/checkout`; the cart sends one key per cart state. A retried submit replays the existing order (`replayed:true`, same `orderId`/`amount`/UPI link) and a unique-index race on simultaneous submits also resolves to the replay. Verified: two identical submits → **1** order row, stock decremented once, same `orderId` returned; a different phone reusing a key gets 409.
6. **Legacy chatbot disabled.** `chatbot_settings.enabled = false` on local and Neon; `GET /api/chatbot` now reports `enabled:false`, `POST` returns `503 Chatbot is currently disabled.` (toggle re-enables it in admin → Chatbot if the widget is ever mounted again).

## Accepted notes (no action)

- **Vercel Firewall / Upstash** would add edge-level protection on top of the new DB-backed limiter — optional.
- **Upload MIME allow-list** is still checked before the sharp sniff as a fast rejection; the sniff is authoritative.
- **Dev-only `drizzle-kit`/esbuild audit entries** (4 moderate) are not shipped in the production bundle.
