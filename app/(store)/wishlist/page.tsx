"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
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
    <>
      <section className="border-b border-line/70 bg-gradient-to-b from-blush/40 via-cream to-cream">
        <div className="container-x py-10 sm:py-14">
          <p className="eyebrow inline-flex items-center gap-2 text-coral">
            <Heart className="size-3.5 fill-coral" /> Saved for later
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="display text-[42px] text-ink sm:text-[56px]">Your wishlist</h1>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
                The little pieces you&apos;ve bookmarked. Tap the heart on any product to keep it here
                across visits.
              </p>
            </div>
            {ids.length > 0 && (
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-ink ring-1 ring-line">
                <Heart className="size-3.5 fill-coral text-coral" />
                {ids.length} {ids.length === 1 ? "piece" : "pieces"}
              </span>
            )}
          </div>
        </div>
      </section>

      <div className="container-x py-10 sm:py-14">
        {loading ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4 xl:gap-x-6">
            {Array.from({ length: Math.min(ids.length, 4) }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[3/4] rounded-2xl bg-sand" />
                <div className="mt-3 h-3 w-1/3 rounded-full bg-sand" />
                <div className="mt-2 h-4 w-3/4 rounded-full bg-sand" />
                <div className="mt-2 h-4 w-1/4 rounded-full bg-sand" />
              </div>
            ))}
          </div>
        ) : visibleProducts.length > 0 ? (
          <ProductGrid products={visibleProducts} />
        ) : (
          <div className="mx-auto max-w-md rounded-3xl border border-dashed border-line bg-white/60 px-6 py-16 text-center">
            <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-blush">
              <Heart className="size-7 text-coral" />
            </span>
            <p className="mt-5 font-serif text-3xl text-ink">No saved pieces yet</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Tap the heart on any product to keep it here. Your list stays on this device.
            </p>
            <Link href="/shop" className="btn-primary mt-6">
              <ShoppingBag className="size-4" /> Browse the shop
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
