import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AtSign, Mail, MapPin, MessageCircle, Phone, Share2, Video } from "lucide-react";
import { api } from "../lib/api";
import { useCatalogVersion } from "../lib/catalog-store";
import { defaultContact, resolveContact } from "../lib/contact";
import type { ContactInfo } from "../types";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Shop all", href: "/shop" },
  { label: "Newborn kits", href: "/collections/new-born-essentials" },
  { label: "Combo offers", href: "/collections/newborn-comfort-combo-set" },
  { label: "Wishlist", href: "/wishlist" },
];

const support: { label: string; href: string }[] = [
  { label: "My account", href: "/account" },
  { label: "Track order", href: "/account" },
  { label: "Shipping policy", href: "/" },
  { label: "Returns & refunds", href: "/" },
  { label: "Contact us", href: "/contact" },
  { label: "Admin studio", href: "/admin" },
];

export function Footer() {
  const [contact, setContact] = useState<ContactInfo>(defaultContact);
  const catalogVersion = useCatalogVersion();

  useEffect(() => {
    api<ContactInfo>("/api/contact")
      .then((info) => setContact(resolveContact(info)))
      .catch(() => setContact(defaultContact));
  }, [catalogVersion]);

  const socials = [
    {
      label: "WhatsApp",
      href: contact.whatsapp,
      icon: MessageCircle,
      tone: "bg-[#25D366] text-white hover:bg-[#1fb457]",
    },
    {
      label: "Instagram",
      href: contact.instagram,
      icon: AtSign,
      tone: "bg-[linear-gradient(135deg,#f9ce34,#ee2a7b_45%,#6228d7)] text-white hover:opacity-90",
    },
    {
      label: "Facebook",
      href: contact.facebook,
      icon: Share2,
      tone: "bg-[#1877F2] text-white hover:bg-[#0f5fc7]",
    },
    {
      label: "YouTube",
      href: contact.youtube,
      icon: Video,
      tone: "bg-[#FF0000] text-white hover:bg-[#d90000]",
    },
  ].filter((item) => item.href.trim().length > 0);

  return (
    <footer className="mt-16 bg-white text-navy">
      <div className="border-t border-line">
        <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1.1fr]">
          <div>
            <Link to="/" className="font-display text-3xl font-semibold tracking-tight text-plum">
              babycon<span className="text-berry">.</span>
            </Link>
            <p className="mt-4 max-w-sm font-display text-[15px] font-bold italic leading-relaxed text-cerulean">
              Trusted by 20,000+ parents who believe in gentle beginnings for their little ones.
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-mauve">
              Soft muslin, gentle cotton and hospital-ready newborn essentials, made in small batches.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {contact.email.trim() ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex size-10 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ea4335,#fbbc05)] text-white shadow-sm transition hover:-translate-y-0.5 hover:opacity-90"
                  aria-label="Email"
                >
                  <Mail className="size-[18px]" />
                </a>
              ) : null}
              {socials.map(({ label, href, icon: Icon, tone }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className={`flex size-10 items-center justify-center rounded-full shadow-sm transition hover:-translate-y-0.5 ${tone}`}
                >
                  <Icon className="size-[18px]" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="font-display text-[17px] font-medium text-navy">Quick links</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="text-navy/75 transition hover:text-berry">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-display text-[17px] font-medium text-navy">Support</p>
            <ul className="mt-4 space-y-3 text-sm text-navy/75">
              <li className="flex gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-cerulean" />
                {contact.address}
              </li>
              <li className="flex gap-2">
                <Phone className="mt-0.5 size-4 shrink-0 text-cerulean" />
                <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="transition hover:text-berry">
                  {contact.phone}
                </a>
              </li>
              <li className="flex gap-2">
                <Mail className="mt-0.5 size-4 shrink-0 text-cerulean" />
                <a href={`mailto:${contact.email}`} className="break-all transition hover:text-berry">
                  {contact.email}
                </a>
              </li>
            </ul>
            <ul className="mt-4 space-y-2 text-sm">
              {support.slice(0, 4).map((item) => (
                <li key={item.label}>
                  <Link to={item.href} className="text-navy/75 transition hover:text-berry">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-blush text-navy">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-[11px] text-navy/70 sm:flex-row">
          <p>© {new Date().getFullYear()} Babycon. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link to="/" className="hover:text-berry">Shipping policy</Link>
            <Link to="/" className="hover:text-berry">Returns</Link>
            <Link to="/contact" className="hover:text-berry">Contact information</Link>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.1em] text-navy/75">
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
