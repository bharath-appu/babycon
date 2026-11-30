import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AtSign, Mail, MapPin, MessageCircle, Phone, Share2, Video } from "lucide-react";
import { api } from "../lib/api";
import { useCatalogVersion } from "../lib/catalog-store";
import type { ContactInfo } from "../types";

const defaultContact: ContactInfo = {
  email: "babycon.clothing@gmail.com",
  phone: "+91 95979 58497",
  address: "Erode, Tamil Nadu, India – 638311",
  whatsapp:
    "https://wa.me/919597958497?text=Hi%20Babycon%2C%20I%27d%20like%20to%20know%20more%20about%20your%20baby%20clothing.",
  instagram: "https://instagram.com",
  facebook: "https://facebook.com",
  youtube: "https://youtube.com",
};

function resolveContact(value?: Partial<ContactInfo> | null): ContactInfo {
  const text = (key: keyof ContactInfo, keepEmpty = false) => {
    const candidate = value?.[key];
    if (typeof candidate !== "string") return defaultContact[key];
    return candidate.trim() || keepEmpty ? candidate : defaultContact[key];
  };
  return {
    email: text("email"),
    phone: text("phone"),
    address: text("address"),
    whatsapp: text("whatsapp"),
    instagram: text("instagram", true),
    facebook: text("facebook", true),
    youtube: text("youtube", true),
  };
}

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Shop all", href: "/shop" },
  { label: "Newborn kits", href: "/collections/new-born-essentials" },
  { label: "Combo offers", href: "/collections/newborn-comfort-combo-set" },
  { label: "Wishlist", href: "/wishlist" },
];

const support: { label: string; href: string; external?: boolean }[] = [
  { label: "My account", href: "/account" },
  { label: "Track order", href: "/account" },
  { label: "Shipping policy", href: "/" },
  { label: "Returns & refunds", href: "/" },
  { label: "Contact us", href: "/#contact", external: true },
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
    { label: "WhatsApp", href: contact.whatsapp, icon: MessageCircle },
    { label: "Instagram", href: contact.instagram, icon: AtSign },
    { label: "Facebook", href: contact.facebook, icon: Share2 },
    { label: "YouTube", href: contact.youtube, icon: Video },
  ].filter((item) => item.href.trim().length > 0);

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
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            {contact.email.trim() ? (
              <a href={`mailto:${contact.email}`} className="flex size-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Email">
                <Mail className="size-4" />
              </a>
            ) : null}
            {socials.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex size-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
              >
                <Icon className="size-4" />
              </a>
            ))}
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
                {item.external ? (
                  <a href={item.href} className="hover:text-white">
                    {item.label}
                  </a>
                ) : (
                  <Link to={item.href} className="hover:text-white">
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-rose">Visit us</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-rose" />
              {contact.address}
            </li>
            <li className="flex gap-2">
              <Phone className="mt-0.5 size-4 shrink-0 text-rose" />
              <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="hover:text-white">
                {contact.phone}
              </a>
            </li>
            <li className="flex gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-rose" />
              <a href={`mailto:${contact.email}`} className="break-all hover:text-white">
                {contact.email}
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
