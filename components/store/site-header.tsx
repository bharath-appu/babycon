"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, Sparkles, User, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useCart } from "@/lib/store/cart";
import { useWishlist } from "@/lib/store/wishlist";
import { cn } from "cn";

type NavItem = { name: string; slug: string };

const nav = [
  { href: "/collections/new-born-essentials", label: "Newborn" },
  { href: "/collections/baby-girl", label: "Baby Girl" },
  { href: "/collections/baby-boy", label: "Baby Boy" },
  { href: "/collections/newborn-comfort-combo-set", label: "Gifting" },
];

const emptySubscribe = () => () => {};

const iconBtn =
  "relative flex size-10 items-center justify-center rounded-full text-ink/70 transition-colors hover:bg-sand hover:text-ink";

export function SiteHeader({
  categories,
  collections,
}: {
  categories: NavItem[];
  collections: NavItem[];
}) {
  const pathname = usePathname();
  const { setOpen, count } = useCart();
  const { count: wishCount } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
    setMegaOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40">
      <div className="overflow-hidden bg-coral text-white">
        <div className="flex w-max animate-marquee">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-8 py-2 pr-8 text-[11px] font-medium tracking-[0.08em]">
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Sparkles className="size-3.5" /> FREE SHIPPING on orders above ₹999
              </span>
              <span className="whitespace-nowrap">Made in small batches in Chennai</span>
              <span className="whitespace-nowrap">Soft muslin · gentle cottons</span>
              <span className="whitespace-nowrap">Loved by 20,000+ parents</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-b border-line/80 bg-cream/92 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between gap-3 sm:h-20">
          <div className="flex items-center gap-1 lg:hidden">
            <button
              className="-ml-2 rounded-full p-2.5 text-ink hover:bg-sand"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="size-5" />
            </button>
          </div>

          <Logo className="lg:flex-1" />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            <div
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                onClick={() => setMegaOpen((open) => !open)}
                aria-expanded={megaOpen}
                className={cn(
                  "flex items-center gap-1 rounded-full px-3.5 py-2 text-[13px] font-semibold text-ink/75 transition-colors hover:bg-sand hover:text-ink",
                  pathname === "/shop" && "text-coral",
                )}
              >
                Shop <ChevronDown className={cn("size-3.5 transition-transform", megaOpen && "rotate-180")} />
              </button>
            </div>
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors hover:bg-sand hover:text-ink",
                  pathname === item.href ? "text-coral" : "text-ink/75",
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/collections/special-offers"
              className="rounded-full px-3.5 py-2 text-[13px] font-bold text-coral transition-colors hover:bg-blush"
            >
              Sale
            </Link>
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1 lg:flex-1 lg:justify-end">
            <Link href="/search" className={iconBtn} aria-label="Search">
              <Search className="size-[19px]" />
            </Link>
            <Link href="/wishlist" className={cn(iconBtn, "hidden sm:flex")} aria-label="Wishlist">
              <Heart className="size-[19px]" />
              {mounted && wishCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-coral px-1 text-[9px] font-bold text-white">
                  {wishCount}
                </span>
              )}
            </Link>
            <Link href="/admin/login" className={cn(iconBtn, "hidden md:flex")} aria-label="Account">
              <User className="size-[19px]" />
            </Link>
            <button onClick={() => setOpen(true)} className={iconBtn} aria-label="Open cart">
              <ShoppingBag className="size-[19px]" />
              {mounted && count > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-forest px-1 text-[9px] font-bold text-cream">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mega menu */}
        {megaOpen && (
          <div
            className="absolute inset-x-0 top-full hidden border-t border-line bg-cream/97 shadow-[0_30px_60px_-40px_rgba(43,33,24,0.5)] backdrop-blur-xl lg:block"
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <div className="container-x grid grid-cols-[1fr_1fr_1fr_1.1fr] gap-10 py-9">
              <div>
                <p className="eyebrow text-coral">Shop by category</p>
                <ul className="mt-4 space-y-2.5">
                  {categories.slice(0, 8).map((category) => (
                    <li key={category.slug}>
                      <Link
                        href={`/shop?category=${category.slug}`}
                        className="text-sm text-ink/70 transition-colors hover:text-coral"
                      >
                        {category.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="eyebrow text-coral">Collections</p>
                <ul className="mt-4 space-y-2.5">
                  {collections.slice(0, 8).map((collection) => (
                    <li key={collection.slug}>
                      <Link
                        href={`/collections/${collection.slug}`}
                        className="text-sm text-ink/70 transition-colors hover:text-coral"
                      >
                        {collection.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="eyebrow text-coral">Good to know</p>
                <ul className="mt-4 space-y-2.5 text-sm text-ink/70">
                  <li><Link href="/shop?sort=newest" className="transition-colors hover:text-coral">New arrivals</Link></li>
                  <li><Link href="/shop?sort=bestseller" className="transition-colors hover:text-coral">Bestsellers</Link></li>
                  <li><Link href="/collections/special-offers" className="transition-colors hover:text-coral">Special offers</Link></li>
                  <li><Link href="/wishlist" className="transition-colors hover:text-coral">Your wishlist</Link></li>
                </ul>
              </div>
              <Link
                href="/collections/new-born-essentials"
                className="group relative overflow-hidden rounded-2xl"
              >
                <Image
                  src="/images/collections/collection-new-born-essentials.jpg"
                  alt="Newborn essentials"
                  fill
                  sizes="320px"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-cream">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-cream/75">Start here</p>
                  <p className="mt-1 font-serif text-xl">Newborn essentials →</p>
                </div>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-50 lg:hidden", mobileOpen ? "" : "pointer-events-none")}>
        <div
          className={cn(
            "absolute inset-0 bg-ink/35 transition-opacity duration-300",
            mobileOpen ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setMobileOpen(false)}
        />
        <div
          className={cn(
            "absolute top-0 left-0 flex h-full w-[min(360px,90vw)] flex-col bg-cream shadow-2xl transition-transform duration-300",
            mobileOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <Logo />
            <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-full p-2 hover:bg-sand">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-6">
            <p className="eyebrow text-coral">Shop</p>
            <nav className="mt-3 flex flex-col" aria-label="Mobile">
              <Link href="/shop" className="border-b border-line py-3.5 font-serif text-2xl text-ink">All products</Link>
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="border-b border-line py-3.5 font-serif text-2xl text-ink">
                  {item.label}
                </Link>
              ))}
              <Link href="/collections/special-offers" className="border-b border-line py-3.5 font-serif text-2xl text-coral">
                Sale
              </Link>
            </nav>

            <p className="eyebrow mt-8 text-coral">Categories</p>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link href={`/shop?category=${category.slug}`} className="text-sm text-ink/70">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8 grid grid-cols-2 gap-3">
              <Link href="/search" className="btn-soft h-11 px-4 text-xs">Search</Link>
              <Link href="/wishlist" className="btn-soft h-11 px-4 text-xs">Wishlist</Link>
            </div>
            <Link href="/admin/login" className="mt-3 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              <User className="size-3.5" /> Staff sign in
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
