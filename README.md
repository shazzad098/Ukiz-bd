# UKIZ-BD — authentic perfume decants in Bangladesh

Try-before-you-commit storefront + admin control room. React 19 + Express + tRPC + Supabase Postgres (Drizzle).

## Quick start

```bash
pnpm install
cp .env.example .env   # fill in values below
pnpm dev               # http://localhost:3000
```

## Environment

| Var | Required | What it does |
|---|---|---|
| `DATABASE_URL` | dev: no / prod: yes | Supabase pooler Postgres URL (port 6543). Without it the app runs on in-memory seed data. |
| `ADMIN_LOGIN_ID` | prod: yes | Admin panel login ID. |
| `ADMIN_PASSWORD_HASH` | prod: yes | scrypt `salt:hash` — generate: `node -e "const c=require('node:crypto');const s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync('YOUR_PASSWORD',s,64).toString('hex'))"`. Legacy `ADMIN_PASSWORD_SHA256` (unsalted sha256 hex) still works but rotate to scrypt. |
| `JWT_SECRET` | prod: yes | 32+ random bytes hex — signs admin + customer cookies. Server refuses to start in production without it. Generate: `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` |
| `ALLOWED_ORIGINS` | no | Extra comma-separated origins allowed for cross-site POSTs (CSRF guard). Same-origin always allowed. |
| `SUPABASE_URL` / `SUPABASE_SERVICE_KEY` | no | Product image uploads. Without them image URLs still work, uploads fail with a clear error. |
| `PORT` | no | Default 3000. |
| `PUBLIC_APP_URL` | bKash only | Public HTTPS origin used for bKash callback URLs. |
| `BKASH_BASE_URL` + `BKASH_USERNAME` + `BKASH_PASSWORD` + `BKASH_APP_KEY` + `BKASH_APP_SECRET` | optional | Enables verified bKash Tokenized Checkout. Leave all blank to use the manual advance-delivery-charge flow (customer Send Money + staff confirmation); a manual transfer is never auto-marked `paid`. |

Production fails fast: missing `JWT_SECRET` or admin credentials → process exits instead of serving with forgeable sessions.

## Google customer sign-in

Customers sign in with Google through Supabase Auth. The app itself is already wired
(`/signin` → `GoogleSignInButton` → Supabase PKCE → `/auth/callback` → `customer.googleLogin`),
so only project configuration is needed. Run the checker at any point:

```bash
npm run auth:check
```

**1. Create a Google OAuth client** (Google Cloud Console → APIs & Services → Credentials →
Create credentials → OAuth client ID → Web application):

- Authorized JavaScript origin: `http://localhost:3000` (and `https://ukizbd.com` for production)
- Authorized redirect URI: `https://crefwgkspebqakhfcofw.supabase.co/auth/v1/callback`

**2. Paste it into Supabase** → Authentication → Providers → Google → enable, then fill in the
Client ID and Client Secret from step 1.

**3. Allow the callback URLs** → Authentication → URL Configuration:

- Site URL: `http://localhost:3000` (production: `https://ukizbd.com`)
- Redirect URLs: `http://localhost:3000/auth/callback`, `https://ukizbd.com/auth/callback`

**4. Add the public anon key** to `.env` — Supabase Dashboard → Project Settings → API keys →
`anon` / `publishable`. The same value goes in both places:

```bash
SUPABASE_ANON_KEY=...
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=...
```

The anon key is public by design (Row Level Security protects the data). Never put
`SUPABASE_SERVICE_KEY` in a `VITE_` variable — that one bypasses RLS.

**5. Restart the dev server** (Vite reads `.env` only at startup) and re-run `npm run auth:check`.
When every line is green, the button appears on `/signin` and `/signup`; without the keys the
button is hidden instead of failing.

How an existing password account connects: signing in with Google using the **same email** links
the Google identity to that customer row (`customers.supabaseUserId`), but only when the visitor is
already signed in with the password on that session — otherwise they are asked to sign in with the
password first. That prevents account takeover by email collision.

## Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Vite + Express dev server |
| `pnpm build` / `pnpm start` | Production build / serve `dist/` |
| `pnpm check` | `tsc --noEmit` |
| `pnpm lint` | ESLint (incl. react-hooks) |
| `pnpm test` | Vitest (auth, CSRF, rate-limit, order pricing and inventory) |
| `pnpm db:push` | Drizzle generate + migrate |
| `npm run auth:check` | Verify Google sign-in env + Supabase provider setup |

Package manager is **pnpm** (`packageManager` field). Do not commit `package-lock.json`.

## Architecture

```
client/src/pages/   Home · Shop · ProductDetails · CommercePages (cart/checkout) · Admin
server/routers.ts   tRPC: products · admin · customer · orders · coupons · contacts · analytics · payments
server/adminAuth.ts scrypt/sha256 credential check + HMAC-signed admin cookie
server/customerAuth.ts scrypt password + HMAC-signed customer cookie
server/_core/       env (fail-fast secrets) · cookies · csrf originCheck · rateLimit · trpc
drizzle/schema.ts   customers · orders · products · coupons · store_settings · payments · contacts · inventory_events · analytics_events
```

Security notes: order prices are recomputed server-side from the catalogue (`resolveOrderItems`); stock is locked and decremented with the order insert in one database transaction; cancellation releases stock with an audit event; login/signup are rate-limited (8/15min per IP+identity); coupons.validate (30/15min per IP), contact submission and orders.create carry their own budgets, plus a blunt 600 req/10min per-IP throttle over `/api`; CSRF origin guard blocks cross-site POSTs (cookies are `SameSite=None` for the OAuth iframe flow); JSON body limit is 1MB globally, 10MB on `/api/trpc` for base64 image uploads; image uploads are magic-byte verified (JPEG/PNG/WEBP/GIF); production forces HTTPS (301 + HSTS), sets CSP/nosniff/SAMEORIGIN headers, hides `X-Powered-By`, and refuses unsalted SHA-256 admin passwords (scrypt only). Customer passwords require 8+ characters.

## Admin

- Login: `/admin/login` with `ADMIN_LOGIN_ID` + password.
- Orders support pagination: `admin.orders({ limit, offset })` (default 100).
- Advance payment: every order must clear at least the delivery charge before it is confirmed. With bKash Tokenized Checkout configured, the customer pays the full amount on the hosted page and the callback confirms the order automatically. Otherwise the customer sends the delivery charge by bKash/Nagad **Send Money**, submits the sender number + TrxID at checkout, and the order stays `Pending` with `paymentStatus = "verifying"` until staff press **Confirm advance** on `/admin/orders` (`admin.verifyPayment`), which sets `paidAmount` to the delivery charge and moves the order to `Processing`. **Reject** cancels the order and releases the reserved stock. Free-delivery orders (subtotal above the threshold) need no advance and are confirmed immediately.
- Website editor: `/admin/website` edits every homepage string — hero (eyebrow, headline, buttons, image, featured product), trust strip, collection / story / family / finder / “why” / closing CTA / footer copy — plus the welcome discount popup (enable, title, message, code, delay). Values live in `store_settings` and are published immediately via `settings.public`; `admin.settings.saveContent` only persists keys declared in `shared/siteContent.ts`. The popup opens once per browser session after the configured delay.
- Inbox: `/admin/contacts` stores contact messages durably and lets staff mark them new, read or resolved.
- Online payment: configure bKash Tokenized Checkout to enable `/api/payments/bkash/callback` and the signed `/api/payments/bkash/webhook`; the app verifies status, amount and currency server-side before marking an order paid.
- City is stored appended to the order address (`"address, city"`).

## SEO

`robots.txt` + `sitemap.xml` + `manus-routes.json` in `client/public`, route-aware canonical/OG/Twitter metadata in `client/src/components/Seo.tsx`, responsive CDN image URLs, and Organization JSON-LD in `client/index.html`.

## Operations

- `GET /healthz` checks database reachability and returns `503` in production when the database is unavailable.
- First-party analytics are stored without customer PII in `analytics_events`; the admin overview shows page views, sessions, checkout starts and client errors.
- Apply migrations with `pnpm db:push` after setting `DATABASE_URL`. The committed SQL migrations are `drizzle/0003_redundant_chamber.sql` and `drizzle/0004_chilly_lila_cheney.sql`.
