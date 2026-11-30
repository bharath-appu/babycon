import { Link } from "react-router-dom";
import { Heart, Plus, Star } from "lucide-react";
import { discount, money } from "../lib/api";
import { useShop } from "../store/shop";
import type { ProductCard as ProductCardType } from "../types";

export function ProductCard({ product, rank }: { product: ProductCardType; rank?: number }) {
  const { add, toggleWish, inWish } = useShop();
  const off = discount(product.price, product.compareAtPrice);
  const wished = inWish(product.id);

  return (
    <div className="group relative">
      <div className="relative overflow-hidden rounded-2xl bg-blush">
        <Link to={`/product/${product.slug}`} className="block aspect-[4/5]">
          {product.images[0] ? (
            <img
              src={product.images[0].url}
              alt={product.images[0].altText || product.name}
              loading="lazy"
              className="absolute inset-0 size-full object-cover transition-opacity duration-500 group-hover:opacity-0"
            />
          ) : null}
          {product.images[1] ? (
            <img
              src={product.images[1].url}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          ) : null}
        </Link>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1">
          {rank ? (
            <span className="rounded-full bg-plum px-2.5 py-1 text-[10px] font-bold text-white">#{rank}</span>
          ) : null}
          {off ? (
            <span className="rounded-full bg-berry px-2.5 py-1 text-[10px] font-bold text-white">{off}% off</span>
          ) : null}
          {product.badges.slice(0, 1).map((badge) => (
            <span key={badge} className="rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-plum">
              {badge}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => toggleWish(product)}
          aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
          className={`absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full shadow-sm transition ${
            wished ? "bg-berry text-white" : "bg-white/90 text-navy hover:text-berry"
          }`}
        >
          <Heart className={`size-4 ${wished ? "fill-current" : ""}`} />
        </button>

        <button
          type="button"
          onClick={() => add(product)}
          className="absolute inset-x-2.5 bottom-2.5 flex h-9 translate-y-2 items-center justify-center gap-1.5 rounded-full bg-white/95 text-[11px] font-bold text-plum opacity-0 shadow-md backdrop-blur transition-all duration-300 hover:bg-berry hover:text-white group-hover:translate-y-0 group-hover:opacity-100 max-sm:translate-y-0 max-sm:opacity-100"
        >
          <Plus className="size-3.5" /> Quick add
        </button>
      </div>

      <div className="mt-2.5">
        <p className="text-[10px] uppercase tracking-[0.12em] text-mauve">{product.category.name}</p>
        <Link to={`/product/${product.slug}`} className="mt-0.5 line-clamp-2 text-[13px] font-semibold leading-snug text-navy hover:text-berry">
          {product.name}
        </Link>
        <div className="mt-1 flex items-center gap-1.5">
          <span className="text-sm font-bold text-plum">{money.format(product.price)}</span>
          {product.compareAtPrice ? (
            <span className="text-xs text-mauve/70 line-through">{money.format(product.compareAtPrice)}</span>
          ) : null}
        </div>
        <div className="mt-0.5 flex items-center gap-1 text-[11px] text-mauve">
          <Star className="size-3 fill-gold text-gold" />
          {product.rating.toFixed(1)} <span className="text-mauve/60">({product.reviewCount})</span>
        </div>
      </div>
    </div>
  );
}
