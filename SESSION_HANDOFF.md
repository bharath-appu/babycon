# Babycon — Session Handoff (2026-12-01, final)

## Live deployment

- Cloudflare Worker: https://babycon.demo862k7.workers.dev
- Verified 200: `/`, `/shop`, product, collection, `/search`, `/account/login`, `/admin/login`, `/sitemap.xml`, `/robots.txt`.
- GitHub `main` is pushed and deploy workflow passes.
- Backup of old static Vite site: `backup/remote-vite-d0c6073` (local + remote branch).

## Changes made after previous handoff

- Resolved divergence by force-pushing local Next.js app (Neon + Cloudflare) to `origin/main`; old Vite history preserved in backup branch.
- Fixed CI `npm ci`: added `diff@^9.0.0` dev dependency and synced `package-lock.json`.
- Fixed Cloudflare 403: user updated Cloudflare API token permissions (Workers Scripts:Edit).
- Fixed live 500 on all pages: disabled `cacheComponents` in `next.config.ts` and removed `export const instant = false` from all routes (Next 16 prerender validation conflict in Cloudflare runtime).
- Removed temporary diagnostic steps from `.github/workflows/deploy-cloudflare.yml`.
- Fixed intermittent live 500/503: Neon queries now use fetch mode on Workers (`neonConfig.poolQueryViaFetch = true`).
- Added edge caching: `worker.ts` caches anonymous public catalog pages for 5 minutes; `public/_headers` caches static assets; `wrangler.jsonc` uses `worker.ts`.
- Verified edge cache: first request `x-babycon-cache: miss`, second `hit`; 100 rapid product requests = 0 failures; admin login still works.
- Local `npm run build` passes after changes.

## Notes

- Local DB: `npx prisma dev start babycon` (ports 51213-51216). `.env` is gitignored.
- Local dev server: `npm run dev` at http://localhost:3000.
- Seeded accounts: admin `admin@babycon.in` / `BabyconAdmin2026!`, viewer `viewer@babycon.in` / `BabyconViewer2026!`, customer `ananya.rao@example.com` / `Babycon2026!`.
- Still manual: rotate API tokens pasted earlier, add Razorpay keys/webhook secret for production payments.
