import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ShopProvider } from "./store/shop";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";

const Shop = lazy(() => import("./pages/Shop").then((module) => ({ default: module.Shop })));
const Product = lazy(() => import("./pages/Product").then((module) => ({ default: module.Product })));
const Collection = lazy(() => import("./pages/Collection").then((module) => ({ default: module.Collection })));
const Contact = lazy(() => import("./pages/Contact").then((module) => ({ default: module.Contact })));
const Cart = lazy(() => import("./pages/Cart").then((module) => ({ default: module.Cart })));
const Checkout = lazy(() => import("./pages/Checkout").then((module) => ({ default: module.Checkout })));
const Success = lazy(() => import("./pages/Success").then((module) => ({ default: module.Success })));
const Login = lazy(() => import("./pages/Login").then((module) => ({ default: module.Login })));
const Account = lazy(() => import("./pages/Account").then((module) => ({ default: module.Account })));
const Wishlist = lazy(() => import("./pages/Wishlist").then((module) => ({ default: module.Wishlist })));
const Search = lazy(() => import("./pages/Search").then((module) => ({ default: module.Search })));
const TrackOrder = lazy(() => import("./pages/TrackOrder").then((module) => ({ default: module.TrackOrder })));
const Admin = lazy(() => import("./pages/Admin").then((module) => ({ default: module.Admin })));

function RouteFallback() {
  return (
    <div className="container-x flex min-h-[60vh] items-center justify-center py-20">
      <div className="flex items-center gap-3 rounded-full border border-line bg-white px-5 py-3 text-sm font-semibold text-navy shadow-sm">
        <span className="size-4 animate-spin rounded-full border-2 border-blush border-t-berry" />
        Loading…
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <p className="font-display text-5xl text-plum">404</p>
      <p className="mt-2 text-sm text-mauve">This little page wandered off.</p>
      <a href="/" className="btn btn-primary mt-5">
        Back home
      </a>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ShopProvider>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="admin" element={<Admin />} />
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="shop" element={<Shop />} />
              <Route path="product/:slug" element={<Product />} />
              <Route path="collections/special-offers" element={<Navigate to="/shop" replace />} />
              <Route path="collections/:slug" element={<Collection />} />
              <Route path="contact" element={<Contact />} />
              <Route path="cart" element={<Cart />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="checkout/success" element={<Success />} />
              <Route path="login" element={<Login />} />
              <Route path="account" element={<Account />} />
              <Route path="wishlist" element={<Wishlist />} />
              <Route path="search" element={<Search />} />
              <Route path="track-order" element={<TrackOrder />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </ShopProvider>
    </BrowserRouter>
  );
}
