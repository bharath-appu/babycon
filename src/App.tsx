import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ShopProvider } from "./store/shop";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Shop } from "./pages/Shop";
import { Product } from "./pages/Product";
import { Collection } from "./pages/Collection";
import { Cart } from "./pages/Cart";
import { Checkout } from "./pages/Checkout";
import { Success } from "./pages/Success";
import { Login } from "./pages/Login";
import { Account } from "./pages/Account";
import { Wishlist } from "./pages/Wishlist";
import { Search } from "./pages/Search";
import { Admin } from "./pages/Admin";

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
        <Routes>
          <Route path="admin" element={<Admin />} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="product/:slug" element={<Product />} />
            <Route path="collections/:slug" element={<Collection />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="checkout/success" element={<Success />} />
            <Route path="login" element={<Login />} />
            <Route path="account" element={<Account />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="search" element={<Search />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ShopProvider>
    </BrowserRouter>
  );
}
