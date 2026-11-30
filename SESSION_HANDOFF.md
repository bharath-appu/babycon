# Babycon — Session Handoff

Use this file to continue the work from another editor/agent (e.g. Antigravity).

## Goal

Production-grade Babycon storefront + admin studio:

- Next.js 16 App Router, React 19, TypeScript, Tailwind 4, shadcn/ui
- Prisma 6 + PostgreSQL (`prisma dev`), NextAuth v5 (JWT), Razorpay test checkout
- Keep 104 demo products, 10 categories, 8 collections, local imagery
- INR (`₹`), dates `DD MMM YYYY`, mobile-first, WCAG AA, SEO/JSON-LD
- Hero = baby/child background video (`public/videos/hero.mp4`), no per-product 3D
- Admin at `/admin`; roles `ADMIN` / `VIEWER` / `CUSTOMER` (MANAGER is being removed)

## Repo state

- Branch: `main`
- Last commit: `ab10041 Restrict admin mutations to admins and managers`
- Remote: `https://github.com/bharath-appu/babycon.git` (pushed through `ab10041`)
- Current working tree has **uncommitted changes** (listed below) — nothing is committed yet.
- Backup branch: `backup/pre-rebase-06859c2`

### Uncommitted changes

Modified:

- `auth.ts` — split credentials into `staff` (ADMIN/VIEWER only) and `customer` (any active user with password) providers; optional Resend provider retained.
- `auth.config.ts` — staff roles `["ADMIN","VIEWER"]`; proxy rules for `/admin` and `/account`; redirects `/account/login` & `/account/register` to `/account` when signed in; protects `/account`.
- `proxy.ts` — matcher now `["/admin/:path*", "/account/:path*"]`.
- `app/admin/login/actions.ts` — uses `signIn("staff", …)`.
- `app/admin/login/page.tsx` — label "Admin · Viewer".
- `app/admin/(panel)/layout.tsx` — staff roles `ADMIN`/`VIEWER`.
- `app/admin/(panel)/actions.ts` — `EDITOR_ROLES = new Set(["ADMIN"])`; all mutations now require editor (viewer read-only).
- `app/admin/(panel)/page.tsx` — staff count filter and seeded-account note updated.
- `components/admin/status-badge.tsx` — **still has `MANAGER` tone; remove it.**
- `components/store/site-header.tsx` — desktop account icon and mobile "My account" now link to `/account` (was `/admin/login`). This fixes the complaint that storefront login went straight to admin.
- `lib/validations/auth.ts` — added `registerSchema` / `RegisterInput`.
- `prisma/schema.prisma` — `Role` enum now `CUSTOMER`, `ADMIN`, `VIEWER` (MANAGER removed; migration not yet created/applied).
- `prisma/seed.ts` — manager account creation and log removed; admin, viewer, 6 customers remain.
- `README.md` — **not yet updated**: still lists MANAGER role + manager credentials.

New files:

- `app/(store)/account/actions.ts` — `customerLoginAction`, `customerRegisterAction`, `customerSignOutAction`; bcrypt hashing, duplicate-email handling, sign-in via `customer` provider with `redirectTo: "/account"`.
- `app/(store)/account/login/login-form.tsx` — customer login form (`useActionState`), password show/hide, demo customer fill button.
- `app/(store)/account/login/page.tsx` — storefront login page (metadata: "Sign in"), links to register and staff sign-in.
- `app/(store)/account/register/register-form.tsx` — name/email/password/confirm form.
- `app/(store)/account/register/page.tsx` — register page.
- `app/(store)/account/page.tsx` — protected account dashboard: profile, recent orders (5), saved addresses, sign-out form.

## Pending work (in order)

1. **Remove remaining MANAGER references**
   - `components/admin/status-badge.tsx`: delete `MANAGER: "border-clay/20 bg-clay/10 text-clay",`
   - `README.md`: role list → `ADMIN` / `VIEWER` / `CUSTOMER`; remove Manager row from seeded accounts; document `/account/login` and `/account/register` for customers, `/admin/login` for staff.
   - Search to confirm: `Select-String -Path ... -Pattern 'MANAGER|manager@'`.

2. **Database migration for enum change**
   - Delete the seeded manager row first (local DB): write a temp `scripts/tmp-clean.ts` using `PrismaClient` to `user.delete({ where: { email: "manager@babycon.in" } })`, run `npx tsx scripts/tmp-clean.ts`, then remove the script. (Use a file, not `node -e`, because PowerShell expands `$` in `$transaction` etc.)
   - Run `npx prisma migrate dev --name remove_manager_role` then `npx prisma generate`.
   - If Prisma cannot alter the enum, inspect generated SQL in `prisma/migrations/.../migration.sql`; it usually recreates the enum type and casts columns.

3. **Verify**
   - `npx tsc --noEmit`
   - `npm run lint`
   - `npm run build`
   - Local server should already run at `http://localhost:3000` (started in background). If DB is down: `npx prisma dev start babycon`.
   - Check routes return 200: `/`, `/shop`, `/account/login`, `/account/register`, `/account` (redirects to login when signed out), `/admin/login`, `/admin`, `/checkout`, `/sitemap.xml`, `/robots.txt`.
   - Test customer login with `ananya.rao@example.com` / `Babycon2026!` → should land on `/account`, **not** `/admin`.
   - Test staff login with `admin@babycon.in` / `BabyconAdmin2026!` at `/admin/login` → should land on `/admin`.
   - Viewer (`viewer@babycon.in` / `BabyconViewer2026!`) can browse admin but cannot save.

4. **Commit and push**
   - `git add -A`
   - `git commit -m "Add customer accounts and remove manager role"`
   - `git push origin main`

## Deployment status

- Vercel project linked: `etheroli/babycon`, project ID `prj_01cdbaAWMc7GH34CunENCNwmwWYF`.
- Vercel CLI logged in as `bharathappug-3629`.
- Production env vars already added: `AUTH_SECRET`, `NEXTAUTH_SECRET`, `AUTH_URL`, `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL` (all `https://babycon-gamma.vercel.app`), `AUTH_TRUST_HOST=true`, `NEXT_PUBLIC_STORE_NAME=Babycon`.
- **Production DB is not set up**: user said they will do the Vercel integration manually. Need `DATABASE_URL` from hosted Postgres, then run migrations + seed against it, then redeploy.
- Razorpay live/test keys and webhook secret are absent; test flow is wired but not end-to-end verified.
- Production deployment is protected by `vercel_authentication`; production URL: `https://babycon-gamma.vercel.app`.

## Credentials / local setup

- Local Prisma Postgres: `npx prisma dev start babycon`; `.env` uses `localhost:51214` with `pgbouncer=true&connection_limit=1`. `.env` is gitignored; never commit it.
- Admin: `admin@babycon.in` / `BabyconAdmin2026!`
- Viewer: `viewer@babycon.in` / `BabyconViewer2026!` (read-only)
- Demo customer: `ananya.rao@example.com` / `Babycon2026!`
- New customers can self-register at `/account/register`.

## Already verified before this session's changes

- `tsc`, lint, production build all passed.
- Storefront, shop, product, collection, search, wishlist, checkout, sitemap, robots → 200.
- All admin sections and detail pages → 200.
- `/api/cart` GET/PUT round-trip → 200.
- Hero video present on `/`; 3D product viewer removed from product detail page.
- Test cart items and test order `BC-2026-9070` were cleaned from local DB (10 seeded orders remain).

## Notes / gotchas

- PowerShell expands `$` inside double-quoted strings; for scripts with `$transaction`, write a `.ts` file and run `npx tsx <file>`.
- Git push in PowerShell prints a NativeCommandError even on success — check the `main -> main` line.
- Keep changes consistent with existing design tokens (`cream`, `forest`, `clay`, `coral`, `line`, `ink`, `muted-foreground`) and existing UI components (`Button`, `Input`, `Label`).
- Do not reintroduce per-product 3D (`product-viewer-3d.tsx`, `@react-three/*` deps are unused).
