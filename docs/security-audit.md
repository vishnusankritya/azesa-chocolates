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
| Low (app / notes) | 7 | 4 | 3 accepted notes |
| Moderate (dev-only deps) | 4 | 0 | 4 (dev tooling, not shipped) |

No injection, auth-bypass, secret-leak, or data-exposure issue was found on the live site. Production dependencies now audit clean (`npm audit --omit=dev` → 0 vulnerabilities).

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

## Remaining notes / recommendations (not blocking)

1. **In-memory rate limiting on serverless (information):** limits are per-instance; bursts within an instance are capped (verified), but a distributed brute force spans cold instances. If the admin API gets public attention, add Vercel Firewall rate rules or Upstash Redis. *Local dev also keys rate-limit buckets by `unknown` when no `x-forwarded-for` is present — harmless locally.*
2. **Session revocation after password change:** rotating `ADMIN_PASSWORD_HASH` does not invalidate existing sessions (signed with `SESSION_SECRET`). Rotate `SESSION_SECRET` too when changing the admin password.
3. **Webhooks don't validate `amount` against the order** (PhonePe/UPIPay/Razorpay) — a captured event marks the order paid without a cross-check; the amount was fixed at creation time, so risk is low. Status-poll endpoints now validate amount and are the normal confirmation path while PhonePe webhook credentials are unset.
4. **Upload MIME check trusts the client `Content-Type`** (`image/gif` passes through unconverted). Admin-only, low risk; a magic-byte sniff would harden it.
5. **Checkout idempotency:** a double-submitted checkout creates two orders (rate-limited to 10/min). Add an idempotency key if desired.
6. **Old `/api/chatbot` endpoint** (rule-based "Azu") is still publicly reachable while the new storefront uses the AZESAMAN guide. Disable it via admin → Chatbot if unused.
7. **`robots.txt`** allows all; `/admin` is `noindex` via metadata. Sitemap lists only public routes.
