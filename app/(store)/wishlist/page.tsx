"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/lib/store/wishlist";
import type { ProductCardData } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";

export default function WishlistPage() {
  const { ids } = useWishlist();
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loadedKey, setLoadedKey] = useState("");
  const key = ids.join(",");
  const loading = ids.length > 0 && loadedKey !== key;

  useEffect(() => {
    if (ids.length === 0) return;
    let cancelled = false;
    fetch(`/api/products/by-ids?ids=${ids.join(",")}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        setProducts(d.products ?? []);
        setLoadedKey(ids.join(","));
      })
      .catch(() => {
        if (cancelled) return;
        setProducts([]);
        setLoadedKey(ids.join(","));
      });
    return () => {
      cancelled = true;
    };
  }, [ids]);

  const visibleProducts = ids.length === 0 ? [] : products;

  return (
    <div className="container-x py-10 sm:py-14">
      <p className="eyebrow text-clay">Saved</p>
      <h1 className="display mt-3 text-[44px] text-ink sm:text-6xl">Your wishlist</h1>
      <div className="mt-10">
        {loading ? (
          <p className="text-sm text-muted-foreground">Loading saved pieces…</p>
        ) : visibleProducts.length > 0 ? (
          <ProductGrid products={visibleProducts} />
        ) : (
          <div className="rounded-xl border border-dashed border-line py-16 text-center">
            <p className="font-serif text-3xl font-light text-ink">No saved pieces yet</p>
            <p className="mt-2 text-sm text-muted-foreground">Tap the heart on any product to keep it here.</p>
            <Link href="/shop" className="mt-6 inline-flex h-11 items-center rounded-md bg-forest px-6 text-[10px] uppercase tracking-[0.18em] text-cream">Browse the shop</Link>
          </div>
        )}
      </div>
    </div>
  );
}
