# Babycon storefront

A static, frontend-only storefront template built with Vite, React 19,
TypeScript, Tailwind CSS 4 and React Router. There is no backend, database or
hosted API: the catalog ships with the app and account, cart, wishlist and
order data are kept in the browser.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173.

```bash
npm run build     # type-check + production bundle in dist/
npm run preview   # serve the production bundle locally
```

## Admin login

- Email: `babycon.clothing@gmail.com`
- Password: `Ani2508*`

The sign-in page fills these credentials for convenience. Authentication is a
local demo implementation; do not use it for real customer data.

## What's included

- 104 products, 10 categories and 8 collections from `data/catalog.json`
- Home, shop, product, collection, search, cart, checkout, wishlist, account,
  login and order-success pages
- Persistent video backdrop across pages using `public/videos/hero.mp4`
- Local cart, wishlist, orders, newsletter signups and demo accounts
- Plum / berry / mauve / cerulean / navy design tokens

## Deploy

Build with `npm run build` and deploy the `dist/` directory to any static host.
Configure the host to rewrite unknown paths to `/index.html` so client-side
routes work on refresh.
