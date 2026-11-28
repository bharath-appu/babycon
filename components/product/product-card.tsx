"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { formatINR } from "@/lib/format";
import type { ProductCardData } from "@/lib/catalog";
import { useWishlist } from "@/lib/store/wishlist";
import { cn } from "cn";

export function ProductCard({ product, className }: { product: ProductCardData; className?: string }) {
  const { has, toggle } = useWishlist();
  const image = product.images[0];
  const hover = product.images[1] ?? image;
  const saved = has(product.id);
  const onSale = product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);

  return (
    <article className={cn("group", className)}>
      <div className="relative overflow-hidden rounded-lg bg-sand">
        <Link href={`/products/${product.slug}`} className="relative block aspect-[3/4]">
          {image && (
            <>
              <Image
                src={image.url}
                alt={image.altText}
                fill
                sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"
                className="object-cover transition-opacity duration-500 group-hover:opacity-0"
              />
              <Image
                src={hover.url}
                alt={hover.altText}
                fill
                sizes="(min-width:1280px) 25vw, (min-width:768px) 33vw, 50vw"
                className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            </>
          )}
        </Link>
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {product.badges[0] && (
            <span className="rounded-full bg-cream/92 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-ink shadow-sm backdrop-blur">
              {product.badges[0]}
            </span>
          )}
          {onSale && (
            <span className="rounded-full bg-clay/92 px-2.5 py-1 text-[9px] uppercase tracking-[0.14em] text-white shadow-sm">
              Sale
            </span>
          )}
        </div>
        <button
          onClick={() => toggle(product.id)}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-cream/90 text-ink shadow-sm backdrop-blur transition hover:bg-cream"
        >
          <Heart className={cn("size-4", saved && "fill-clay text-clay")} />
        </button>
      </div>
      <div className="pt-3.5">
        <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">{product.category.name}</p>
        <Link href={`/products/${product.slug}`} className="mt-1 block font-serif text-[22px] leading-tight font-light text-ink hover:text-clay">
          {product.name}
        </Link>
        <div className="mt-2 flex items-center gap-2 text-sm">
          <span className="text-ink">{formatINR(product.price)}</span>
          {onSale && <span className="text-muted-foreground line-through">{formatINR(product.compareAtPrice!)}</span>}
        </div>
      </div>
    </article>
  );
}
