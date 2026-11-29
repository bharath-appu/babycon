"use client";

import { CartProvider } from "@/lib/store/cart";
import { WishlistProvider } from "@/lib/store/wishlist";
import { Toaster } from "@/components/ui/sonner";
import { CartDrawer } from "./cart-drawer";

export function StoreProviders({ children }: { children: React.ReactNode }) {
  return (
    <WishlistProvider>
      <CartProvider>
        {children}
        <CartDrawer />
        <Toaster position="bottom-center" />
      </CartProvider>
    </WishlistProvider>
  );
}
