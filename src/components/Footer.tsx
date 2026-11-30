import { Link } from "react-router-dom";
import { AtSign, Mail, MapPin, Phone } from "lucide-react";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Shop all", href: "/shop" },
  { label: "Newborn kits", href: "/collections/new-born-essentials" },
  { label: "Combo offers", href: "/collections/newborn-comfort-combo-set" },
  { label: "Wishlist", href: "/wishlist" },
];

const support = [
  { label: "My account", href: "/account" },
  { label: "Track order", href: "/account" },
  { label: "Shipping policy", href: "/" },
  { label: "Returns & refunds", href: "/" },
  { label: "Contact us", href: "/" },
];

export function Footer() {
  return (
    <footer className="mt-16 bg-plum text-cream/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
        <div>
          <Link to="/" className="font-display text-3xl font-semibold text-white">
            babycon<span className="text-rose">.</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-cream/65">
            Trusted by 20,000+ parents who believe in gentle beginnings for their little ones.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <a href="https://instagram.com" target="_blank" rel="noreferrer" className="flex size-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Instagram">
              <AtSign className="size-4" />
            </a>
            <a href="mailto:babycon.clothing@gmail.com" className="flex size-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Email">
              <Mail className="size-4" />
            </a>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose">Quick links</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {quickLinks.map((item) => (
              <li key={item.label}>
                <Link to={item.href} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose">Support</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {support.map((item) => (
              <li key={item.label}>
                <Link to={item.href} className="hover:text-white">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose">Visit us</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-rose" />
              Erode, Tamil Nadu, India – 638311
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 size-4 shrink-0 text-rose" />
              <a href="tel:+919597958497" className="hover:text-white">+91 95979 58497</a>
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-rose" />
              <a href="mailto:babycon.clothing@gmail.com" className="hover:text-white">
                babycon.clothing@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-[11px] text-cream/55 sm:flex-row">
          <p>© {new Date().getFullYear()} Babycon. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <span>Visa</span>
            <span>Mastercard</span>
            <span>UPI</span>
            <span>Razorpay</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
