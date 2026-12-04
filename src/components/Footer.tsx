import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { api } from "../lib/api";
import { useCatalogVersion } from "../lib/catalog-store";
import { defaultContact, resolveContact } from "../lib/contact";
import type { ContactInfo } from "../types";
import { Logo } from "./Logo";

const supportLinks = [
  { label: "Terms & Conditions", href: "/" },
  { label: "Privacy Policy", href: "/" },
  { label: "Shipping, Returns & Cancellation", href: "/" },
];

type FooterLink = {
  label: string;
  href: string;
  external?: boolean;
};

function LinkList({ links }: { links: FooterLink[] }) {
  return (
    <ul className="mt-4 space-y-3 text-base">
      {links.map((link) => (
        <li key={link.label}>
          {link.external ? (
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="inline-block leading-snug text-black underline-offset-4 transition hover:text-[#5c0f27] hover:underline"
            >
              {link.label}
            </a>
          ) : (
            <Link
              to={link.href}
              className="inline-block leading-snug text-black underline-offset-4 transition hover:text-[#5c0f27] hover:underline"
            >
              {link.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Footer() {
  const [contact, setContact] = useState<ContactInfo>(defaultContact);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const catalogVersion = useCatalogVersion();

  useEffect(() => {
    api<ContactInfo>("/api/contact")
      .then((info) => setContact(resolveContact(info)))
      .catch(() => setContact(defaultContact));
  }, [catalogVersion]);

  const careLinks: FooterLink[] = [
    { label: "About Us", href: "/" },
    { label: "Shop by Age", href: "/#shop-by-age" },
    ...(contact.instagram.trim()
      ? [{ label: "Instagram", href: contact.instagram, external: true }]
      : []),
    ...(contact.facebook.trim()
      ? [{ label: "Facebook", href: contact.facebook, external: true }]
      : []),
  ];

  async function subscribe(event: React.FormEvent) {
    event.preventDefault();
    const normalized = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalized)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }
    setStatus("sending");
    setMessage("");
    try {
      await api<{ ok: boolean }>("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({ email: normalized }),
      });
      setStatus("done");
      setMessage("You're on the list. Thank you!");
      setEmail("");
    } catch {
      setStatus("error");
      setMessage("Could not subscribe right now. Please try again.");
    }
  }

  return (
    <footer className="mt-16">
      {/* Brand promise band */}
      <div className="bg-cerulean text-white">
        <div className="container-x flex flex-col items-center gap-1.5 py-9 text-center">
          <p className="font-display text-[clamp(22px,3.4vw,34px)] font-semibold leading-tight tracking-tight">
            Babycon Promise
          </p>
          <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/80 sm:text-xs">
            Buy better · Buy less · Wear more
          </p>
        </div>
      </div>

      {/* Baker Miller pink body */}
      <div className="bg-baker text-black">
        <div className="container-x grid gap-10 py-12 lg:grid-cols-[1.05fr_1.65fr] lg:gap-16 lg:py-14">
          <div>
            <Link to="/" className="inline-flex" aria-label="Babycon home">
              <Logo plaque className="h-8" />
            </Link>

            <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-black">
              Join our mailing list
            </p>
            <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-black">
              New arrivals, restocks and gentle offers — no noise.
            </p>

            <form className="mt-4 w-full max-w-md" onSubmit={subscribe} noValidate>
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <div className="flex flex-col gap-2.5 md:flex-row">
                <input
                  id="footer-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status !== "idle") {
                      setStatus("idle");
                      setMessage("");
                    }
                  }}
                  placeholder="Enter your email"
                  className="h-[52px] w-full min-w-0 rounded-full border border-[#d95f86]/35 bg-[#ffe3ec] px-6 text-[15px] text-black outline-none placeholder:text-black/60 focus:border-black focus:bg-[#fff7fa] focus:ring-2 focus:ring-black/20 md:h-12 md:flex-1"
                />
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="inline-flex h-[52px] items-center justify-center rounded-full bg-cerulean px-7 text-xs font-bold uppercase tracking-[0.18em] text-white transition hover:bg-[#095a4a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-baker-ink/40 disabled:cursor-not-allowed disabled:opacity-60 md:h-12"
                >
                  {status === "sending" ? "Sending…" : "Subscribe"}
                </button>
              </div>
              <p
                aria-live="polite"
                className={`mt-2 min-h-[1.25rem] text-[13px] ${
                  status === "error"
                    ? "font-semibold text-[#7a233f]"
                    : "font-semibold text-[#054d3e]"
                }`}
              >
                {message}
              </p>
            </form>

            <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-black">
              Soft muslin, gentle cotton and hospital-ready newborn essentials, made in small
              batches for every little first.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <p className="font-display text-lg font-semibold tracking-tight">Support</p>
              <LinkList links={supportLinks} />
            </div>

            <div>
              <p className="font-display text-lg font-semibold tracking-tight">Care</p>
              <LinkList links={careLinks} />
            </div>

            <div>
              <p className="font-display text-lg font-semibold tracking-tight">Contact</p>
              <ul className="mt-4 space-y-3 text-base text-black">
                <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 size-4 shrink-0 text-black/70" />
                  <a
                    href={`mailto:${contact.email}`}
                    className="break-all underline-offset-4 transition hover:text-[#5c0f27] hover:underline"
                  >
                    {contact.email}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 size-4 shrink-0 text-black/70" />
                  <a
                    href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                    className="underline-offset-4 transition hover:text-[#5c0f27] hover:underline"
                  >
                    {contact.phone}
                  </a>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-black/70" />
                  <span className="leading-snug">{contact.address}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Legal + payment row */}
      <div className="bg-baker-ink text-white/70">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} Babycon. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link to="/contact" className="transition hover:text-white">
              Contact us
            </Link>
            <Link to="/" className="transition hover:text-white">
              Shipping policy
            </Link>
            <Link to="/" className="transition hover:text-white">
              Returns
            </Link>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-white/70">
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
