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

## Admin studio

Open `/admin` directly. The admin password is verified server-side by the Worker
using the `ADMIN_PASSWORD` secret; no admin credentials are included in the
frontend bundle.

## Admin studio

Open `/admin` (or use the studio link in the header/footer) to manage the
storefront. The studio can add and edit products, categories, collections,
banners, testimonials, FAQs, age-circle photos, the hero poster and the hero
video. Uploaded images and videos are stored in this browser with IndexedDB;
catalog edits are stored with `localStorage`. Changes appear immediately across
the home, shop, product and collection pages, but they are not synced to other
devices or visitors.

## What's included

- 104 products, 10 categories and 8 collections from `data/catalog.json`
- Home, shop, product, collection, search, cart, checkout, wishlist, account,
  login, admin studio and order-success pages
- Editorial storefront UI with animated hero, age circles, category tiles and
  refined product cards
- Persistent video backdrop with admin-selectable hero video and poster
- Local cart, wishlist, orders, newsletter signups and demo accounts
- Plum / berry / mauve / cerulean / navy design tokens

## Deploy

Build with `npm run build` and deploy the `dist/` directory to any static host.
Configure the host to rewrite unknown paths to `/index.html` so client-side
routes work on refresh.
