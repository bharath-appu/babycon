# Babycon

A production-grade rebuild of the Babycon storefront — premium baby essentials, made in small batches.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS 4**, **shadcn/ui**, **Prisma 6**, **PostgreSQL**, and **NextAuth v5**.

> **Current milestone: Step 1–2 complete.** The project scaffold, database schema, catalog seed, admin authentication, and a live database verification dashboard are ready. The storefront itself is Step 3.

---

## What is already in place

- **Next.js 16.4.6** App Router, TypeScript, Tailwind 4, shadcn/ui (`radix-nova` preset)
- **PostgreSQL + Prisma 6.19.3** with a full commerce/CMS schema and an applied `init` migration
- **104 products** recovered from the demo, with prices, compare-at prices, SKUs, stock, sizes, colours, descriptions, highlights, ratings, badges, and collection links
- **185 product images** stored locally in `public/images/products/` (64 MB), plus 14 banner/collection assets
- **10 categories**, **8 collections**, **10 sample orders**, **6 reviews**, **3 coupons**, homepage sections, FAQs, testimonials, banners, settings, shipping zones, and email templates
- **NextAuth v5** credentials login, optional Resend magic links, JWT sessions (7 days), and `ADMIN` / `MANAGER` / `VIEWER` / `CUSTOMER` roles
- **Protected `/admin`** route group with its own layout, sidebar, sign-out, and a live dashboard showing real database counts
- **INR formatting** (`₹1,499`) and **DD MMM YYYY** dates via `lib/format.ts`
- Responsive, mobile-first admin and login screens with the Babycon brand palette

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Start the local Prisma Postgres server (detached)
npm run db:start

# 3. Confirm the DATABASE_URL in .env matches `prisma dev ls`
#    (the local URL is also printed by db:start)

# 4. Apply migrations and seed the catalog
npm run db:migrate
npm run db:seed

# 5. Start the app
npm run dev
```

Open:

- Storefront placeholder — <http://localhost:3000>
- Admin — <http://localhost:3000/admin> (redirects to the login page)
- Prisma Studio — `npm run db:studio`

### Seeded accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@babycon.in` | `BabyconAdmin2026!` |
| Manager | `manager@babycon.in` | `BabyconManager2026!` |
| Viewer | `viewer@babycon.in` | `BabyconViewer2026!` |
| Customer | `ananya.rao@example.com` | `Babycon2026!` |

Only staff roles can sign in to `/admin`. Customers cannot access the studio.

---

## Environment

Copy `.env.example` to `.env` and fill in real values for production. Local development is already configured.

```env
DATABASE_URL="postgres://postgres:postgres@localhost:51214/template1?sslmode=disable&pgbouncer=true&connection_limit=1"
AUTH_SECRET="..."
AUTH_URL="http://localhost:3000"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

The local Prisma Postgres proxy shares one connection, so `pgbouncer=true&connection_limit=1` is required. Parallel prepared statements will otherwise fail with `prepared statement "s0" already exists`.

For production, point `DATABASE_URL` at Neon or Supabase with `sslmode=require`, generate a fresh `AUTH_SECRET`, and add Razorpay test keys. Razorpay is **test mode only** in this build.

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

## Project structure

```text
D:\ABNP
├─ app/
│  ├─ admin/
│  │  ├─ actions.ts                  # sign-out server action
│  │  ├─ login/
│  │  │  ├─ actions.ts               # credentials server action
│  │  │  ├─ login-form.tsx           # client form, validation, demo fill
│  │  │  └─ page.tsx                 # split-screen admin login
│  │  └─ (panel)/
│  │     ├─ layout.tsx               # staff guard + admin shell
│  │     └─ page.tsx                 # live DB verification dashboard
│  ├─ api/auth/[...nextauth]/
│  │  └─ route.ts                    # Auth.js handlers
│  ├─ globals.css                    # Tailwind 4 + Babycon brand tokens
│  ├─ icon.svg                       # app icon
│  ├─ layout.tsx                     # fonts, metadata, JSON-LD-ready shell
│  └─ page.tsx                       # branded Step 2 holding page
├─ components/
│  ├─ admin/admin-nav.tsx            # active-aware admin navigation
│  ├─ brand/logo.tsx                 # wordmark
│  └─ ui/                            # shadcn primitives
├─ lib/
│  ├─ db.ts                          # Prisma singleton
│  ├─ format.ts                      # INR, dates, initials
│  ├─ utils.ts                       # cn()
│  └─ validations/auth.ts            # Zod login schema
├─ prisma/
│  ├─ data/products.json             # 104 recovered products
│  ├─ migrations/20261128073310_init/
│  ├─ schema.prisma                  # full commerce/CMS schema
│  └─ seed.ts                        # idempotent reset + seed
├─ public/
│  ├─ icon.svg
│  └─ images/
│     ├─ banners/                    # hero, editorial, story
│     ├─ collections/                # 8 collection covers
│     └─ products/                   # 185 local product images
├─ scripts/
│  ├─ check-db.ts                    # integrity + credential check
│  ├─ download-assets.mjs            # banner/collection downloader
│  └─ download-images.mjs            # product image downloader
├─ types/next-auth.d.ts              # Session/User/JWT role augmentation
├─ auth.config.ts                    # edge-safe config + authorized callback
├─ auth.ts                           # Credentials + Resend + Prisma adapter
├─ proxy.ts                          # /admin route protection (Next 16)
├─ next.config.ts
├─ package.json
└─ README.md
```

---

## Database model

The Prisma schema covers the full build, not just Step 2:

- **Auth:** `User`, `Account`, `Session`, `VerificationToken`
- **Catalog:** `Product`, `ProductImage`, `Category`, `Collection` (implicit many-to-many)
- **Commerce:** `Order`, `OrderItem`, `OrderEvent`, `CartItem`, `WishlistItem`, `Address`, `Coupon`, `CouponRedemption`, `Review`
- **Operations:** `InventoryLog`, `ShippingZone`, `EmailTemplate`, `AuditLog`
- **Content:** `Banner`, `HomepageSection`, `Testimonial`, `Faq`, `ContactMessage`, `NewsletterSubscriber`, `SiteSetting`

Enums: `Role`, `OrderStatus`, `PaymentStatus`, `PaymentMethod`, `CouponType`, `InventoryReason`, `ContactStatus`, `HomepageSectionType`.

---

## Verification

Run the database integrity check:

```bash
npx tsx scripts/check-db.ts
```

Expected highlights:

- 9 users (3 staff + 6 customers)
- 104 products, 185 images, 10 categories, 8 collections
- 10 orders with items and events
- Admin password verifies against the bcrypt hash
- Paid revenue aggregates correctly

The `/admin` dashboard also proves the live connection on every request: it renders product, order, customer, revenue, inventory, review, and content counts from PostgreSQL, plus the query latency.

Production build verified with:

```bash
npm run build
```

Routes:

```text
○ /                     Static holding page
○ /admin/login          Static login
ƒ /admin                Dynamic, protected dashboard
ƒ /api/auth/[...nextauth]
ƒ Proxy (Middleware)
```

---

## Security notes

- Passwords are hashed with bcrypt (cost 12).
- Sessions are signed JWTs with a 7-day max age.
- `/admin` is protected twice: in `proxy.ts` for the optimistic check and again in the panel layout for the authoritative check.
- Credentials login rejects inactive users and any role outside `ADMIN`, `MANAGER`, `VIEWER`.
- `.env` is git-ignored; `.env.example` contains placeholders only.
- No real payment credentials are present. Razorpay remains in test mode.

---

## Next: Step 3

The storefront rebuild will add:

1. Global header, announcement bar, footer, cart drawer, and mobile navigation
2. Homepage chapters driven by `HomepageSection`, `Banner`, `Collection`, and `Testimonial`
3. Shop, collection, and product detail pages backed by Prisma
4. Search, filters, sorting, wishlist, and cart persistence
5. SEO metadata, JSON-LD, sitemap, and robots
6. The first lazy-loaded R3F product experience with a WebGL fallback

Step 1–2 is intentionally scoped to the foundation. The admin CRUD screens, checkout, and 3D experiences follow in later steps.
