import Link from "next/link";
import { Camera, ThumbsUp, Play, Mail, Phone, MapPin, LockKeyhole } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { NewsletterForm } from "./newsletter-form";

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
    title: "Help",
    links: [
      { href: "/shop", label: "Shipping & delivery" },
      { href: "/shop", label: "Returns & replacement" },
      { href: "/shop", label: "Size guide" },
      { href: "/search", label: "Search" },
      { href: "/wishlist", label: "Wishlist" },
    ],
  },
  {
    title: "Babycon",
    links: [
      { href: "/shop", label: "Our story" },
      { href: "/collections/newborn-comfort-combo-set", label: "Gift sets" },
      { href: "mailto:hello@babycon.in", label: "hello@babycon.in" },
      { href: "/admin/login", label: "Staff sign in" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-forest text-cream">
      <div className="container-x">
        <div className="grid gap-8 border-b border-cream/12 py-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow text-butter">Join the little list</p>
            <h2 className="display mt-2 text-[32px] text-cream sm:text-[40px]">
              10% off your first order, plus soft little updates.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-cream/65">
              New arrivals, small-batch restocks and gentle parenting notes. No noise, we promise.
            </p>
          </div>
          <div className="lg:justify-self-end lg:w-full lg:max-w-md">
            <NewsletterForm compact />
            <p className="mt-3 text-[11px] text-cream/50">By joining you agree to our friendly privacy policy.</p>
          </div>
        </div>

        <div className="grid gap-10 py-12 lg:grid-cols-[1.3fr_repeat(3,1fr)] lg:gap-12">
          <div>
            <Logo className="text-cream" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/65">
              Premium baby essentials, thoughtfully made in small batches in Chennai. Soft on skin, gentle on the planet.
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {[
                { href: "https://instagram.com", label: "Instagram", Icon: Camera },
                { href: "https://facebook.com", label: "Facebook", Icon: ThumbsUp },
                { href: "https://youtube.com", label: "YouTube", Icon: Play },
                { href: "mailto:hello@babycon.in", label: "Email", Icon: Mail },
              ].map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex size-10 items-center justify-center rounded-full border border-cream/15 text-cream/75 transition-colors hover:border-coral hover:bg-coral hover:text-white"
                >
                  <Icon className="size-[17px]" />
                </a>
              ))}
            </div>
            <div className="mt-6 space-y-2 text-sm text-cream/65">
              <p className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0 text-butter" /> Chennai, Tamil Nadu, India</p>
              <a href="tel:+918220316720" className="flex items-center gap-2 transition-colors hover:text-cream"><Phone className="size-4 text-butter" /> +91 82203 16720</a>
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-cream/50">{column.title}</p>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-cream/75 transition-colors hover:text-butter">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-cream/12 py-6 text-[11px] text-cream/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Babycon. All rights reserved.</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>Prices in INR · Secure test checkout</span>
            <span className="hidden sm:inline">Visa · Mastercard · UPI</span>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1.5 transition-colors hover:border-coral/50 hover:text-butter"
            >
              <LockKeyhole className="size-3" /> Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
