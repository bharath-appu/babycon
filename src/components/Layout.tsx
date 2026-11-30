import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { FloatingActions } from "./FloatingActions";
import { useShop } from "../store/shop";

export function Layout() {
  const { pathname } = useLocation();
  const { notice } = useShop();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="page-in flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
      <FloatingActions />
      {notice && (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-plum px-5 py-2.5 text-xs font-semibold text-white shadow-xl">
          {notice}
        </div>
      )}
    </div>
  );
}
