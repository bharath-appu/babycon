"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, Heart, Plus, Star, X } from "lucide-react";
import { formatINR } from "@/lib/format";
import type { ProductCardData } from "@/lib/catalog";
import { useWishlist } from "@/lib/store/wishlist";
import { useCart } from "@/lib/store/cart";
import { cn } from "cn";

export function ProductCard({ product, className }: { product: ProductCardData; className?: string }) {
  const { has, toggle } = useWishlist();
  const { addItem } = useCart();
  const image = product.images[0];
  const hover = product.images[1] ?? image;
  const saved = has(product.id);
  const onSale = product.compareAtPrice != null && product.compareAtPrice > product.price;
  const discount = onSale
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;
  const soldOut = product.stock < 1;
  const hasSizes = product.sizes.length > 1;
  const [pickerOpen, setPickerOpen] = useState(false);
  const [addedSize, setAddedSize] = useState<string | null>(null);

  const add = (size: string) => {
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: image?.url ?? "/images/banners/hero-1.jpg",
        stock: product.stock,
        size,
        color: product.colors[0],
      },
      1,
    );
    setPickerOpen(false);
    setAddedSize(size);
    window.setTimeout(() => setAddedSize(null), 1800);
  };

  const quickAdd = () => {
    if (soldOut) return;
    if (hasSizes) {
      setPickerOpen((open) => !open);
      return;
    }
    add(product.sizes[0] ?? "One Size");
  };

  return (
    <article className={cn("group relative flex flex-col", className)}>
      <div className="relative overflow-hidden rounded-2xl bg-sand ring-1 ring-line/70">
        <Link href={`/products/${product.slug}`} className="relative block aspect-[3/4]">
          {image && (
            <>
              <Image
                src={image.url}
                alt={image.altText}
                fill
                sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              {hover !== image && (
                <Image
                  src={hover.url}
                  alt={hover.altText}
                  fill
                  sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"
                  className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
              )}
            </>
          )}
          {soldOut && (
            <span className="absolute inset-0 flex items-center justify-center bg-ink/35">
              <span className="rounded-full bg-white/95 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-ink shadow-sm">
                Out of stock
              </span>
            </span>
          )}
        </Link>

        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {onSale && (
            <span className="rounded-full bg-coral px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-white shadow-sm">
              {discount}% off
            </span>
          )}
          {product.badges[0] && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-ink shadow-sm backdrop-blur">
              {product.badges[0]}
            </span>
          )}
        </div>

        <button
          onClick={() => toggle(product.id)}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition active:scale-90",
            saved ? "text-coral" : "text-ink/60 hover:text-coral",
          )}
        >
          <Heart className="size-[17px]" fill={saved ? "currentColor" : "none"} />
        </button>

        {/* Quick add — expands into a size picker for multi-size products. */}
        <div className="absolute inset-x-3 bottom-3 z-10">
          {pickerOpen ? (
            <div className="rounded-2xl bg-white/97 p-3 shadow-[0_16px_40px_-18px_rgba(43,33,24,0.45)] backdrop-blur">
              <div className="mb-2 flex items-start justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink">Select size</p>
                  <p className="truncate text-[10px] text-muted-foreground">{product.name}</p>
                </div>
                <button
                  onClick={() => setPickerOpen(false)}
                  aria-label="Close size picker"
                  className="shrink-0 text-muted-foreground hover:text-ink"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => add(size)}
                    className="h-9 rounded-lg text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-cream"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                onClick={quickAdd}
                disabled={soldOut}
                aria-label={soldOut ? "Out of stock" : hasSizes ? "Quick add — choose a size" : "Add to bag"}
                className={cn(
                  "flex size-10 items-center justify-center rounded-full bg-white text-ink shadow-[0_10px_24px_-12px_rgba(43,33,24,0.6)] transition-all duration-200",
                  soldOut
                    ? "cursor-not-allowed opacity-40"
                    : "hover:scale-110 hover:bg-ink hover:text-cream active:scale-95",
                )}
              >
                {addedSize ? <Check className="size-4" /> : <Plus className="size-4" />}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="pt-3.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-coral">{product.category.name}</p>
        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 line-clamp-2 block font-serif text-[19px] leading-[1.25] text-ink transition-colors hover:text-coral"
        >
          {product.name}
        </Link>

        {product.rating > 0 && (
          <div className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground">
            <Star className="size-3.5 fill-butter text-butter" />
            <span className="font-medium text-ink">{product.rating.toFixed(1)}</span>
            <span>({product.reviewCount})</span>
          </div>
        )}

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-[15px] font-bold text-ink">{formatINR(product.price)}</span>
          {onSale && (
            <>
              <span className="text-xs text-muted-foreground line-through">{formatINR(product.compareAtPrice!)}</span>
              <span className="text-[11px] font-bold text-coral">{discount}% off</span>
            </>
          )}
        </div>

        {(product.colors.length > 1 || product.sizes.length > 1) && (
          <p className="mt-1.5 line-clamp-1 text-[11px] text-muted-foreground">
            {product.colors.length > 1 ? `${product.colors.length} colours · ` : ""}
            {product.sizes.slice(0, 3).join(" · ")}
            {product.sizes.length > 3 ? ` +${product.sizes.length - 3}` : ""}
          </p>
        )}
      </div>
    </article>
  );
}
