"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/brand/logo";
import { useCart } from "@/lib/store/cart";
import { useWishlist } from "@/lib/store/wishlist";
import { cn } from "cn";

const nav = [
  { href: "/shop", label: "Shop" },
  { href: "/collections/new-born-essentials", label: "Newborn" },
  { href: "/collections/baby-girl", label: "Baby Girl" },
  { href: "/collections/baby-boy", label: "Baby Boy" },
  { href: "/collections/newborn-comfort-combo-set", label: "Gifting" },
];

const emptySubscribe = () => () => {};

export function SiteHeader() {
  const pathname = usePathname();
  const { setOpen, count } = useCart();
  const { count: wishCount } = useWishlist();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/95 backdrop-blur">
      <div className="bg-forest px-4 py-2 text-center text-[9px] uppercase tracking-[0.22em] text-cream/80">
        Made in small batches in Chennai · Free shipping over ₹999
      </div>
      <div className="container-x flex h-16 items-center justify-between gap-4 sm:h-20">
        <button className="p-2 -ml-2 lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
          <Menu className="size-5 text-ink" />
        </button>

        <Logo />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-[10.5px] uppercase tracking-[0.16em] transition-colors hover:text-clay",
                pathname === item.href ? "text-clay" : "text-ink/75",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/search" className="rounded-full p-2 text-ink/75 hover:bg-sand hover:text-ink" aria-label="Search">
            <Search className="size-[18px]" />
          </Link>
          <Link href="/wishlist" className="relative rounded-full p-2 text-ink/75 hover:bg-sand hover:text-ink" aria-label="Wishlist">
            <Heart className="size-[18px]" />
            {mounted && wishCount > 0 && <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-clay px-1 text-[9px] text-white">{wishCount}</span>}
          </Link>
          <Link href="/admin/login" className="hidden rounded-full p-2 text-ink/75 hover:bg-sand hover:text-ink sm:inline-flex" aria-label="Account">
            <User className="size-[18px]" />
          </Link>
          <button onClick={() => setOpen(true)} className="relative rounded-full p-2 text-ink/75 hover:bg-sand hover:text-ink" aria-label="Open cart">
            <ShoppingBag className="size-[18px]" />
            {mounted && count > 0 && <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-forest px-1 text-[9px] text-cream">{count}</span>}
          </button>
        </div>
      </div>

      <div className={`fixed inset-0 z-50 lg:hidden ${mobileOpen ? "" : "pointer-events-none"}`}>
        <div className={`absolute inset-0 bg-ink/30 transition-opacity ${mobileOpen ? "opacity-100" : "opacity-0"}`} onClick={() => setMobileOpen(false)} />
        <div className={`absolute top-0 left-0 h-full w-[min(340px,88vw)] bg-cream p-6 shadow-2xl transition-transform ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
          <div className="flex items-center justify-between">
            <Logo />
            <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-full p-2 hover:bg-sand"><X className="size-5" /></button>
          </div>
          <nav className="mt-10 flex flex-col" aria-label="Mobile">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className="border-b border-line py-4 font-serif text-2xl font-light text-ink">
                {item.label}
              </Link>
            ))}
            <Link href="/search" onClick={() => setMobileOpen(false)} className="border-b border-line py-4 font-serif text-2xl font-light text-ink">Search</Link>
            <Link href="/wishlist" onClick={() => setMobileOpen(false)} className="border-b border-line py-4 font-serif text-2xl font-light text-ink">Wishlist</Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
