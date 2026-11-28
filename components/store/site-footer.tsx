import Link from "next/link";
import { Logo } from "@/components/brand/logo";

const columns = [
  {
    title: "Shop",
    links: [
      { href: "/shop", label: "All products" },
      { href: "/collections/new-born-essentials", label: "Newborn essentials" },
      { href: "/collections/baby-girl", label: "Baby girl" },
      { href: "/collections/baby-boy", label: "Baby boy" },
      { href: "/collections/special-offers", label: "Special offers" },
    ],
  },
  {
    title: "Babycon",
    links: [
      { href: "/shop", label: "Our story" },
      { href: "/search", label: "Search" },
      { href: "/wishlist", label: "Wishlist" },
      { href: "/admin/login", label: "Admin" },
    ],
  },
  {
    title: "Care",
    links: [
      { href: "mailto:hello@babycon.in", label: "hello@babycon.in" },
      { href: "/shop", label: "Shipping & returns" },
      { href: "/shop", label: "Size guide" },
      { href: "/shop", label: "Contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-[#f3eee6]">
      <div className="container-x grid gap-10 py-14 lg:grid-cols-[1.2fr_repeat(3,1fr)] lg:gap-12">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Premium baby essentials, thoughtfully made in small batches in Chennai. Soft on skin, gentle on the planet.
          </p>
          <p className="mt-5 text-[10px] uppercase tracking-[0.18em] text-clay">Made with care · Chennai, India</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink/55">{col.title}</p>
            <ul className="mt-4 space-y-3">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line/80">
        <div className="container-x flex flex-col gap-3 py-6 text-[10px] uppercase tracking-[0.14em] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Babycon. All rights reserved.</span>
          <span>Prices in INR · Test checkout only</span>
        </div>
      </div>
    </footer>
  );
}
