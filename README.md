# Babycon

A production-grade Babycon storefront and admin studio for premium baby essentials, made in small batches.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS 4**, **shadcn/ui**, **Prisma 6**, **PostgreSQL**, and **NextAuth v5**.

> **Status:** storefront, admin CRUD, DB-backed cart, SEO, and Razorpay **test-mode** checkout are implemented. Production payment capture and live shipping/provider integrations remain.

---

## Features

- **Storefront** — home with a baby/child hero video, shop with filters/sort/pagination, collections, product detail, search, wishlist, cart drawer, checkout, and order success
- **Catalog** — 104 products, 185 local product images, 10 categories, 8 collections, reviews, badges, sizes, colours, and stock
- **Cart** — localStorage for instant UI plus a database-backed `/api/cart` session sync
- **Checkout** — server-validated orders, atomic stock decrement, Razorpay test checkout, signature verification, and webhook handling
- **Admin** — dashboard, products, orders, customers, inventory, collections, content, coupons, analytics, and settings
- **Auth** — NextAuth v5 credentials login, optional Resend magic links, JWT sessions, and `ADMIN` / `VIEWER` / `CUSTOMER` roles
- **SEO** — metadata, canonicals, sitemap, robots, Organization/WebSite/Product/Breadcrumb JSON-LD
- **Design** — mobile-first, WCAG AA-minded, INR formatting (`₹1,499`), and `DD MMM YYYY` dates

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Start the local Prisma Postgres server (detached)
npm run db:start

# 3. Confirm DATABASE_URL in .env matches `npx prisma dev ls`

# 4. Apply migrations and seed the catalog
npm run db:migrate
npm run db:seed

# 5. Start the app
npm run dev
```

Open:

- Storefront — <http://localhost:3000>
- Admin — <http://localhost:3000/admin>
- Prisma Studio — `npm run db:studio`

### Seeded accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@babycon.in` | `BabyconAdmin2026!` |
| Viewer | `viewer@babycon.in` | `BabyconViewer2026!` |
| Customer | `ananya.rao@example.com` | `Babycon2026!` |

Customers sign in at `/account/login` and register at `/account/register`. Staff sign in at `/admin/login` (only `ADMIN` and `VIEWER` can access `/admin`).

---

## Environment

Copy `.env.example` to `.env` and fill in real values for production.

```env
DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable&pgbouncer=true&connection_limit=1"
AUTH_SECRET="..."
AUTH_URL="http://localhost:3000"
NEXTAUTH_URL="http://localhost:3000"
AUTH_TRUST_HOST="true"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Razorpay test mode
RAZORPAY_KEY_ID="rzp_test_..."
RAZORPAY_KEY_SECRET="..."
RAZORPAY_WEBHOOK_SECRET="..."
```

The local Prisma Postgres proxy shares one connection, so `pgbouncer=true&connection_limit=1` is required. Parallel prepared statements otherwise fail with `prepared statement "s0" already exists`.

For production, point `DATABASE_URL` at Neon or Supabase with `sslmode=require`, generate a fresh `AUTH_SECRET`, and use Razorpay **test** keys. Configure the Razorpay webhook to `https://your-domain/api/razorpay/webhook` with the same `RAZORPAY_WEBHOOK_SECRET`.

Without Razorpay keys, checkout still creates a `PENDING` order and returns a test-mode response. No real payment is captured.

---

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js in development |
| `npm run build` | Production build (type-checked) |
| `npm start` | Start the production server |
| `npm run lint` | ESLint |
| `npm run db:start` | Start local Prisma Postgres (`babycon`) |
| `npm run db:stop` | Stop the local database |
| `npm run db:migrate` | Create/apply migrations |
| `npm run db:seed` | Seed admin, catalog, content, orders |
| `npm run db:studio` | Open Prisma Studio |
| `npm run db:reset` | Reset the database and re-run migrations/seed |

---

## Routes

### Storefront

| Route | Purpose |
| --- | --- |
| `/` | Home, hero video, featured collections, editorial content |
| `/shop` | Catalog with search, category/collection filters, sorting, pagination |
| `/collections/[slug]` | Collection landing page |
| `/products/[slug]` | Product detail with gallery, variants, reviews, JSON-LD |
| `/search` | Storefront search (noindex) |
| `/wishlist` | Local wishlist (noindex) |
| `/checkout` | Checkout form and Razorpay test flow (noindex) |
| `/checkout/success` | Order status lookup |
| `/account`, `/account/login`, `/account/register` | Customer account dashboard, sign-in, and registration |
| `/sitemap.xml`, `/robots.txt` | SEO endpoints |

### Admin

`/admin` (dashboard), `/admin/products`, `/admin/orders`, `/admin/customers`, `/admin/inventory`, `/admin/collections`, `/admin/content`, `/admin/coupons`, `/admin/analytics`, `/admin/settings`.

### API

| Route | Purpose |
| --- | --- |
| `/api/auth/[...nextauth]` | Auth.js handlers |
| `/api/cart` | GET/PUT/DELETE database cart session |
| `/api/checkout` | Validate checkout, create order, optional Razorpay order |
| `/api/razorpay/verify` | Verify payment signature and mark order paid |
| `/api/razorpay/webhook` | Razorpay webhook with HMAC verification |
| `/api/products/by-ids` | Hydrate local cart items from the database |

---

## Project structure

```text
app/
  (store)/                  # storefront route group
  admin/                    # login + protected panel
    (panel)/actions.ts      # admin server actions
    (panel)/_lib/           # query param helpers
  api/                      # auth, cart, checkout, Razorpay, products
  sitemap.ts, robots.ts     # SEO
components/
  admin/                    # admin UI primitives
  home/                     # hero video and homepage sections
  product/                  # product grid/cards
  seo/                      # JSON-LD helper
  ui/                       # shadcn primitives
lib/
  store/                    # cart + wishlist contexts
  db.ts                     # Prisma singleton
  format.ts                 # INR, dates, initials
prisma/
  data/products.json        # 104 recovered products
  migrations/               # init migration
  schema.prisma             # commerce/CMS schema
  seed.ts                   # idempotent reset + seed
public/
  images/                   # banners, collections, products
  videos/hero.mp4           # Mixkit baby clip (free license)
auth.config.ts              # edge-safe auth config
auth.ts                     # Credentials + Resend + Prisma adapter
proxy.ts                    # /admin route protection
```

---

## Database model

- **Auth:** `User`, `Account`, `Session`, `VerificationToken`
- **Catalog:** `Product`, `ProductImage`, `Category`, `Collection`
- **Commerce:** `Order`, `OrderItem`, `OrderEvent`, `CartItem`, `WishlistItem`, `Address`, `Coupon`, `CouponRedemption`, `Review`
- **Operations:** `InventoryLog`, `ShippingZone`, `EmailTemplate`, `AuditLog`
- **Content:** `Banner`, `HomepageSection`, `Testimonial`, `Faq`, `ContactMessage`, `NewsletterSubscriber`, `SiteSetting`

Enums: `Role`, `OrderStatus`, `PaymentStatus`, `PaymentMethod`, `CouponType`, `InventoryReason`, `ContactStatus`, `HomepageSectionType`.

---

## Verification

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Checked locally:

- `/`, `/shop`, `/products/[slug]`, `/collections/[slug]`, `/search`, `/wishlist`, `/checkout` → `200`
- `/sitemap.xml`, `/robots.txt` → `200`
- Admin login plus all admin sections and detail pages → `200`
- `/api/cart` GET/PUT round-trip → `200`

### Deployment

The app is Vercel-ready. Set the environment variables above in the Vercel project, point `DATABASE_URL` at a hosted Postgres (Neon/Supabase), then redeploy. Local Prisma Postgres is not reachable from Vercel.

Vercel Hobby is for non-commercial use. A commercial store needs Vercel Pro or a free commercial stack such as Cloudflare Workers/Pages + Neon Free + R2.

---

## Notes

- Razorpay is **test mode only** in this build; no live keys or real capture.
- The hero video is a free Mixkit clip stored at `public/videos/hero.mp4`; replace it with licensed brand footage before launch.
- Product images are local demo assets recovered from the original storefront.
