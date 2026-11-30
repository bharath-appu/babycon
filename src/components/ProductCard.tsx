import { Link } from "react-router-dom";
import { ArrowUpRight, Heart, MoveUpRight } from "lucide-react";
import { money } from "../lib/api";
import { assetUrl } from "../lib/assets";
import { useShop } from "../store/shop";
import type { ProductCard as ProductCardType } from "../types";

export function ProductCard({ product }: { product: ProductCardType }) {
  const { toggleWish, inWish } = useShop();
  const wished = inWish(product.id);
  const href = `/product/${product.slug}`;

  return (
    <article className="group relative">
      <div className="image-frame aspect-[4/5] shadow-[0_18px_44px_-32px_rgba(89,37,58,0.55)] transition-all duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_28px_60px_-34px_rgba(89,37,58,0.6)]">
        <Link to={href} className="absolute inset-0 z-[1]" aria-label={`View ${product.name}`}>
          {product.images[0] ? (
            <img
              src={assetUrl(product.images[0].url)}
              alt={product.images[0].altText || product.name}
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition-all duration-700 group-hover:scale-105 group-hover:opacity-0"
            />
          ) : null}
          {product.images[1] ? (
            <img
              src={assetUrl(product.images[1].url)}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover opacity-0 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
            />
          ) : null}
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 z-[2] flex flex-col gap-1.5">
          <span className="glass-pill rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-plum">
            {product.category.name}
          </span>
          {product.badges[0] ? (
            <span className="w-fit rounded-full bg-berry px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-white shadow-md">
              {product.badges[0]}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => toggleWish(product)}
          aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute right-3 top-3 z-[3] flex size-9 items-center justify-center rounded-full shadow-md transition hover:scale-110 ${
            wished ? "bg-berry text-white" : "glass-pill text-navy hover:text-berry"
          }`}
        >
          <Heart className={`size-4 ${wished ? "fill-current" : ""}`} />
        </button>

        <Link
          to={href}
          className="absolute inset-x-3 bottom-3 z-[3] hidden h-10 translate-y-2 items-center justify-center gap-1.5 rounded-full bg-white/95 text-[11px] font-bold uppercase tracking-[0.12em] text-plum opacity-0 shadow-lg backdrop-blur transition-all duration-300 hover:bg-berry hover:text-white group-hover:translate-y-0 group-hover:opacity-100 sm:flex"
        >
          View details <MoveUpRight className="size-3.5" />
        </Link>
      </div>

      <div className="px-0.5 pt-3">
        <Link to={href} className="line-clamp-2 text-[13px] font-semibold leading-snug text-navy transition group-hover:text-berry">
          {product.name}
        </Link>
        <div className="mt-1.5 flex items-end justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-sm font-bold text-plum">{money.format(product.price)}</span>
            {product.compareAtPrice ? (
              <span className="text-[11px] text-mauve/70 line-through">{money.format(product.compareAtPrice)}</span>
            ) : null}
          </div>
          <Link to={href} aria-label={`Open ${product.name}`} className="flex size-7 shrink-0 items-center justify-center rounded-full bg-blush text-berry transition group-hover:bg-berry group-hover:text-white">
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
