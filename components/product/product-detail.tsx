"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Leaf,
  Maximize2,
  Minus,
  Package,
  Plus,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import { formatINR } from "@/lib/format";
import { useCart } from "@/lib/store/cart";
import { useWishlist } from "@/lib/store/wishlist";
import { toast } from "sonner";
import { cn } from "cn";

export type ProductDetailData = {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sizes: string[];
  colors: string[];
  fabric: string | null;
  care: string | null;
  badges: string[];
  rating: number;
  reviewCount: number;
  category: { name: string; slug: string };
  images: { url: string; altText: string }[];
};

const SIZE_GUIDE = [
  ["Size", "Age", "Height", "Weight"],
  ["0-3M", "0–3 months", "50–60 cm", "3–6 kg"],
  ["3-6M", "3–6 months", "60–68 cm", "6–8 kg"],
  ["6-12M", "6–12 months", "68–76 cm", "8–10 kg"],
  ["1-2Y", "1–2 years", "76–88 cm", "10–12 kg"],
  ["2-3Y", "2–3 years", "88–98 cm", "12–14 kg"],
];

const TABS = [
  { id: "description", label: "Description" },
  { id: "fabric", label: "Fabric & care" },
  { id: "shipping", label: "Shipping & returns" },
] as const;

export function ProductDetail({ product }: { product: ProductDetailData }) {
  const router = useRouter();
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();

  const images = product.images.length
    ? product.images
    : [{ url: "/images/banners/hero-1.jpg", altText: product.name }];
  const [imageIndex, setImageIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [size, setSize] = useState(product.sizes[0] ?? "One Size");
  const [color, setColor] = useState(product.colors[0] ?? "");
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("description");
  const [sizeGuide, setSizeGuide] = useState(false);
  const [added, setAdded] = useState(false);
  const stripRef = useRef<HTMLDivElement>(null);

  const onSale = product.compareAtPrice != null && product.compareAtPrice > product.price;
  const discount = onSale
    ? Math.round(((product.compareAtPrice! - product.price) / product.compareAtPrice!) * 100)
    : 0;
  const soldOut = product.stock < 1;
  const maxQty = Math.max(1, Math.min(10, product.stock));
  const wished = has(product.id);

  useEffect(() => {
    if (!lightbox && !sizeGuide) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightbox(false);
        setSizeGuide(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightbox, sizeGuide]);

  const selectImage = (index: number) => {
    setImageIndex(index);
    stripRef.current?.scrollTo({ left: index * (stripRef.current.clientWidth || 1), behavior: "smooth" });
  };

  const buildItem = () => ({
    productId: product.id,
    slug: product.slug,
    name: product.name,
    price: product.price,
    image: images[0].url,
    stock: product.stock,
    size: product.sizes.length ? size : undefined,
    color: product.colors.length ? color : undefined,
  });

  const addToBag = (buyNow = false) => {
    if (soldOut) return;
    addItem(buildItem(), Math.min(qty, maxQty));
    if (buyNow) {
      router.push("/checkout");
      return;
    }
    setAdded(true);
    toast.success("Added to your bag", { description: `${product.name} · ${size}` });
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="container-x pb-28 pt-6 sm:pt-10 md:pb-16">
      <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
        {/* ── Gallery ─────────────────────────────────────────────── */}
        <div className="flex min-w-0 flex-col-reverse gap-3 md:flex-row md:gap-4">
          <div className="no-scrollbar flex gap-3 overflow-x-auto md:w-20 md:flex-col md:overflow-visible">
            {images.map((image, index) => (
              <button
                key={`${image.url}-${index}`}
                onClick={() => selectImage(index)}
                aria-label={`Show photo ${index + 1}`}
                className={cn(
                  "relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-xl bg-sand ring-2 transition md:w-full",
                  imageIndex === index ? "ring-coral" : "ring-transparent hover:ring-line",
                )}
              >
                <Image src={image.url} alt={image.altText} fill sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>

          <div className="relative min-w-0 flex-1">
            {/* Mobile swipe strip */}
            <div className="md:hidden">
              <div
                ref={stripRef}
                onScroll={() => {
                  const strip = stripRef.current;
                  if (!strip) return;
                  const index = Math.round(strip.scrollLeft / Math.max(1, strip.clientWidth));
                  if (index !== imageIndex) setImageIndex(index);
                }}
                className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-2xl"
              >
                {images.map((image, index) => (
                  <div key={`${image.url}-m-${index}`} className="relative aspect-[4/5] w-full shrink-0 snap-center bg-sand">
                    <Image src={image.url} alt={image.altText} fill loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} sizes="100vw" className="object-cover" />
                  </div>
                ))}
              </div>
              {images.length > 1 && (
                <div className="mt-2 flex items-center justify-center gap-1.5">
                  {images.map((image, index) => (
                    <span
                      key={`dot-${image.url}-${index}`}
                      className={cn("h-1.5 rounded-full transition-all", imageIndex === index ? "w-5 bg-coral" : "w-1.5 bg-line")}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Desktop main image */}
            <div className="relative hidden aspect-[4/5] overflow-hidden rounded-2xl bg-sand ring-1 ring-line md:block">
              <Image
                src={images[imageIndex].url}
                alt={images[imageIndex].altText}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width:1024px) 42vw, 100vw"
                className="object-cover"
              />
              <button
                onClick={() => setLightbox(true)}
                className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-2 text-[11px] font-semibold text-ink shadow-sm backdrop-blur transition hover:bg-white"
              >
                <Maximize2 className="size-3.5" /> View larger
              </button>
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setImageIndex((index) => (index - 1 + images.length) % images.length)}
                    aria-label="Previous photo"
                    className="absolute top-1/2 left-3 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm backdrop-blur transition hover:bg-white"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    onClick={() => setImageIndex((index) => (index + 1) % images.length)}
                    aria-label="Next photo"
                    className="absolute top-1/2 right-3 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-sm backdrop-blur transition hover:bg-white"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </>
              )}
            </div>

            <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 md:top-4 md:left-4">
              {onSale && (
                <span className="rounded-full bg-coral px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-white shadow-sm">
                  {discount}% off
                </span>
              )}
              {product.badges[0] && (
                <span className="rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-ink shadow-sm">
                  {product.badges[0]}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── Info ────────────────────────────────────────────────── */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-coral">{product.category.name}</p>
          <h1 className="display mt-2 text-[34px] text-ink sm:text-[42px]">{product.name}</h1>

          {product.rating > 0 && (
            <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      "size-4",
                      star <= Math.round(product.rating) ? "fill-butter text-butter" : "fill-line text-line",
                    )}
                  />
                ))}
              </span>
              <span className="font-semibold text-ink">{product.rating.toFixed(1)}</span>
              <span>({product.reviewCount} reviews)</span>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="text-[28px] font-bold text-ink">{formatINR(product.price)}</span>
            {onSale && (
              <>
                <span className="text-base text-muted-foreground line-through">{formatINR(product.compareAtPrice!)}</span>
                <span className="rounded-full bg-blush px-2.5 py-1 text-[11px] font-bold text-coral">{discount}% off</span>
              </>
            )}
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">MRP inclusive of all taxes</p>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
            {soldOut ? (
              <span className="font-semibold text-destructive">Out of stock</span>
            ) : (
              <span className="inline-flex items-center gap-1 font-semibold text-forest">
                <Check className="size-4" /> In stock · {product.stock} available
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Truck className="size-4 text-coral" /> Delivery in 3–7 business days
            </span>
          </div>

          {product.shortDescription && (
            <p className="mt-4 text-sm leading-[1.8] text-muted-foreground">{product.shortDescription}</p>
          )}

          {/* Sizes */}
          {product.sizes.length > 0 && (
            <div className="mt-7">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">
                  Size <span className="font-normal text-muted-foreground">· {size}</span>
                </p>
                <button
                  onClick={() => setSizeGuide(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-coral hover:text-coral-dark"
                >
                  <Ruler className="size-3.5" /> Size guide
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.sizes.map((option) => (
                  <button
                    key={option}
                    onClick={() => setSize(option)}
                    className={cn(
                      "min-w-14 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition",
                      size === option
                        ? "border-ink bg-ink text-cream"
                        : "border-line bg-white text-ink/75 hover:border-ink/30 hover:text-ink",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Colours */}
          {product.colors.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-semibold text-ink">
                Colour <span className="font-normal text-muted-foreground">· {color}</span>
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.colors.map((option) => (
                  <button
                    key={option}
                    onClick={() => setColor(option)}
                    className={cn(
                      "rounded-full border px-3.5 py-2 text-xs font-medium transition",
                      color === option
                        ? "border-coral bg-blush text-coral"
                        : "border-line bg-white text-ink/70 hover:border-ink/25 hover:text-ink",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + wishlist */}
          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-full border border-line bg-white">
              <button
                onClick={() => setQty((value) => Math.max(1, value - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                className="flex size-11 items-center justify-center text-ink/70 transition hover:text-ink disabled:opacity-30"
              >
                <Minus className="size-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold">{qty}</span>
              <button
                onClick={() => setQty((value) => Math.min(maxQty, value + 1))}
                disabled={qty >= maxQty}
                aria-label="Increase quantity"
                className="flex size-11 items-center justify-center text-ink/70 transition hover:text-ink disabled:opacity-30"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <button
              onClick={() => toggle(product.id)}
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              className={cn(
                "flex size-11 items-center justify-center rounded-full border transition active:scale-95",
                wished ? "border-coral bg-blush text-coral" : "border-line bg-white text-ink/60 hover:text-coral",
              )}
            >
              <Heart className="size-[18px]" fill={wished ? "currentColor" : "none"} />
            </button>
            <p className="text-[11px] text-muted-foreground">Only {maxQty} per order</p>
          </div>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              onClick={() => addToBag(false)}
              disabled={soldOut}
              className="btn-primary flex-1"
            >
              {added ? <><Check className="size-4" /> Added to bag</> : <><Package className="size-4" /> Add to bag</>}
            </button>
            <button
              onClick={() => addToBag(true)}
              disabled={soldOut}
              className="btn-dark flex-1"
            >
              Buy now
            </button>
          </div>

          {/* Promises */}
          <div className="mt-6 grid grid-cols-3 gap-2.5 text-center">
            {[
              { Icon: Sparkles, label: "Handpicked", sub: "with care" },
              { Icon: Truck, label: "Quick dispatch", sub: "1–2 days" },
              { Icon: BadgeCheck, label: "Premium quality", sub: "checked by hand" },
            ].map(({ Icon, label, sub }) => (
              <div key={label} className="rounded-2xl border border-line bg-white px-2 py-3">
                <Icon className="mx-auto size-5 text-coral" />
                <p className="mt-1.5 text-[11px] font-semibold text-ink">{label}</p>
                <p className="text-[10px] text-muted-foreground">{sub}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div className="mt-8 border-t border-line pt-5">
            <div className="flex flex-wrap gap-1.5">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "rounded-full px-4 py-2 text-xs font-semibold transition",
                    tab === item.id ? "bg-ink text-cream" : "text-muted-foreground hover:bg-sand hover:text-ink",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-4 min-h-28">
              {tab === "description" && (
                <div className="prose-baby" dangerouslySetInnerHTML={{ __html: product.description }} />
              )}
              {tab === "fabric" && (
                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                  <p className="flex items-start gap-2"><Leaf className="mt-0.5 size-4 shrink-0 text-forest" /> <span><span className="font-semibold text-ink">Fabric:</span> {product.fabric ?? "Premium muslin & gentle cotton"}</span></p>
                  <p className="flex items-start gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-forest" /> <span><span className="font-semibold text-ink">Care:</span> {product.care ?? "Gentle machine or hand wash with mild detergent. Warm iron. Softens with every wash."}</span></p>
                </div>
              )}
              {tab === "shipping" && (
                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                  <p className="flex items-start gap-2"><Truck className="mt-0.5 size-4 shrink-0 text-coral" /> Free shipping on orders over ₹999. Standard delivery in 3–7 business days across India.</p>
                  <p className="flex items-start gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-coral" /> Only replacements for damaged or incorrect products. Contact us within 24 hours of delivery with an unboxing video.</p>
                  <p className="text-[11px]">Test checkout only — no real payment is collected in this demo.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Lightbox ──────────────────────────────────────────────── */}
      {lightbox && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-ink/95 p-4" role="dialog" aria-modal="true" aria-label={`${product.name} photos`}>
          <div className="flex items-center justify-between text-cream">
            <span className="text-xs text-cream/70">{imageIndex + 1} / {images.length}</span>
            <button onClick={() => setLightbox(false)} aria-label="Close full screen" className="flex size-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20">
              <X className="size-5" />
            </button>
          </div>
          <div className="relative flex-1">
            <Image src={images[imageIndex].url} alt={images[imageIndex].altText} fill sizes="100vw" className="object-contain" />
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setImageIndex((index) => (index - 1 + images.length) % images.length)}
                  aria-label="Previous photo"
                  className="absolute top-1/2 left-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-cream backdrop-blur transition hover:bg-white/25"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  onClick={() => setImageIndex((index) => (index + 1) % images.length)}
                  aria-label="Next photo"
                  className="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-cream backdrop-blur transition hover:bg-white/25"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </div>
          <div className="no-scrollbar mt-3 flex justify-center gap-2 overflow-x-auto">
            {images.map((image, index) => (
              <button
                key={`lb-${image.url}-${index}`}
                onClick={() => setImageIndex(index)}
                className={cn(
                  "relative size-14 shrink-0 overflow-hidden rounded-lg ring-2 transition",
                  imageIndex === index ? "ring-coral" : "ring-white/20",
                )}
              >
                <Image src={image.url} alt="" fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Size guide ────────────────────────────────────────────── */}
      {sizeGuide && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/45 p-4" onClick={() => setSizeGuide(false)}>
          <div className="w-full max-w-md rounded-3xl bg-cream p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-2xl text-ink">Size guide</h3>
              <button onClick={() => setSizeGuide(false)} aria-label="Close size guide" className="rounded-full p-2 hover:bg-sand">
                <X className="size-4" />
              </button>
            </div>
            <table className="mt-4 w-full text-sm">
              <tbody>
                {SIZE_GUIDE.map((row, index) => (
                  <tr key={index} className={index === 0 ? "text-[10px] uppercase tracking-[0.12em] text-muted-foreground" : "border-t border-line"}>
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className={cn("py-2.5", cellIndex === 0 && "font-semibold text-ink")}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-[11px] text-muted-foreground">Between sizes? Size up for a little extra room to grow.</p>
            <button onClick={() => setSizeGuide(false)} className="btn-primary mt-5 h-11 w-full text-xs">Got it</button>
          </div>
        </div>
      )}

      {/* ── Mobile sticky bar ─────────────────────────────────────── */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-cream/97 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] text-muted-foreground">{product.name}</p>
          <p className="text-sm font-bold text-ink">
            {formatINR(product.price)} {onSale && <span className="text-[11px] font-normal text-muted-foreground line-through">{formatINR(product.compareAtPrice!)}</span>}
          </p>
        </div>
        <button onClick={() => addToBag(false)} disabled={soldOut} className="btn-primary h-11 shrink-0 px-6 text-xs">
          {soldOut ? "Out of stock" : added ? "Added" : "Add to bag"}
        </button>
      </div>
    </div>
  );
}
