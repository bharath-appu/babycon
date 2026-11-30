import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { api } from "../lib/api";
import type { Category, Collection } from "../types";
import { useShop } from "../store/shop";

const ageLinks = [
  { label: "Newborn to 3 Months", href: "/shop" },
  { label: "3 – 6 Months", href: "/shop" },
  { label: "6 – 12 Months", href: "/shop" },
  { label: "1 – 2 Years", href: "/shop" },
  { label: "2+ Years", href: "/shop" },
];

const simpleNav = [
  { label: "Newborn Hospital Kits", href: "/collections/new-born-essentials" },
  { label: "Combo Offers", href: "/collections/newborn-comfort-combo-set" },
  { label: "Diapering", href: "/shop" },
  { label: "Baby Essentials", href: "/shop" },
  { label: "Beddings", href: "/shop" },
  { label: "Baby Care", href: "/shop" },
  { label: "Ethnic Wear", href: "/shop" },
];

const iconClass =
  "relative flex size-9 items-center justify-center rounded-full text-navy transition-colors hover:bg-blush hover:text-berry";

export function Header() {
  const { count, setDrawerOpen, wishlist } = useShop();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    api<Category[]>("/api/categories").then(setCategories).catch(() => undefined);
    api<Collection[]>("/api/collections").then(setCollections).catch(() => undefined);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40">
      <div className="overflow-hidden bg-plum text-white">
        <div className="flex w-max marquee">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-10 py-2 pr-10 text-[11px] font-medium tracking-wide">
              <span>🎁 FREE SHIPPING on all orders above ₹1999</span>
              <span>Welcome to the Babycon store</span>
              <span>Gentle muslin · made in small batches</span>
              <span>Loved by 20,000+ parents</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-b border-line bg-white/95 backdrop-blur">
        <div className="container-x flex h-16 items-center gap-2 sm:h-[72px]">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>

          <Link to="/" className="flex items-center gap-1.5">
            <span className="font-display text-[26px] font-semibold tracking-tight text-plum">
              babycon<span className="text-berry">.</span>
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            <NavLink to="/" className="rounded-full px-3 py-2 text-[12.5px] font-semibold text-navy/80 hover:bg-blush hover:text-berry">
              Home
            </NavLink>
            <div className="relative" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
              <button className="flex items-center gap-1 rounded-full px-3 py-2 text-[12.5px] font-semibold text-navy/80 hover:bg-blush hover:text-berry">
                Shop by Age <ChevronDown className="size-3.5" />
              </button>
              {mega && (
                <div className="absolute left-0 top-full z-50 w-[640px] rounded-2xl border border-line bg-white p-6 shadow-2xl">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="eyebrow text-cerulean">Shop by age</p>
                      <ul className="mt-3 space-y-2">
                        {ageLinks.map((item) => (
                          <li key={item.label}>
                            <Link to={item.href} className="text-sm text-navy/75 hover:text-berry">
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="eyebrow text-cerulean">Collections</p>
                      <ul className="mt-3 space-y-2">
                        {collections.slice(0, 6).map((collection) => (
                          <li key={collection.slug}>
                            <Link to={`/collections/${collection.slug}`} className="text-sm text-navy/75 hover:text-berry">
                              {collection.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between rounded-xl bg-blush px-4 py-3">
                    <p className="text-xs font-semibold text-plum">Newborn hospital kits, ready to go home.</p>
                    <Link to="/collections/new-born-essentials" className="text-xs font-bold text-berry link-underline">
                      Explore
                    </Link>
                  </div>
                </div>
              )}
            </div>
            <div className="relative group">
              <button className="flex items-center gap-1 rounded-full px-3 py-2 text-[12.5px] font-semibold text-navy/80 hover:bg-blush hover:text-berry">
                Baby Clothing <ChevronDown className="size-3.5" />
              </button>
              <div className="invisible absolute left-0 top-full z-50 w-[520px] rounded-2xl border border-line bg-white p-6 opacity-0 shadow-2xl transition group-hover:visible group-hover:opacity-100">
                <p className="eyebrow text-cerulean">Shop by clothing</p>
                <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2">
                  {categories.map((category) => (
                    <li key={category.slug}>
                      <Link to={`/shop?category=${category.slug}`} className="text-sm text-navy/75 hover:text-berry">
                        {category.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {simpleNav.slice(0, 3).map((item) => (
              <Link key={item.label} to={item.href} className="rounded-full px-3 py-2 text-[12.5px] font-semibold text-navy/80 hover:bg-blush hover:text-berry">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-0.5">
            <button className={iconClass} onClick={() => setSearchOpen((value) => !value)} aria-label="Search">
              <Search className="size-[18px]" />
            </button>
            <Link to="/account" className={`${iconClass} hidden sm:flex`} aria-label="Account">
              <User className="size-[18px]" />
            </Link>
            <Link to="/wishlist" className={`${iconClass} hidden sm:flex`} aria-label="Wishlist">
              <Heart className="size-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-cerulean text-[9px] font-bold text-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button className={iconClass} onClick={() => setDrawerOpen(true)} aria-label="Open bag">
              <ShoppingBag className="size-[18px]" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-berry text-[9px] font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-line bg-white">
            <form
              className="container-x flex items-center gap-2 py-3"
              onSubmit={(event) => {
                event.preventDefault();
                setSearchOpen(false);
                navigate(`/search?q=${encodeURIComponent(query)}`);
              }}
            >
              <Search className="size-4 text-mauve" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search muslin, swaddles, jablas…"
                className="h-9 flex-1 bg-transparent text-sm outline-none placeholder:text-mauve/60"
              />
              <button type="submit" className="btn btn-primary h-9 px-4 text-xs">
                Search
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}>
        <div
          className={`absolute inset-0 bg-plum/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute left-0 top-0 flex h-full w-[86vw] max-w-[360px] flex-col bg-white shadow-2xl transition-transform ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <span className="font-display text-2xl font-semibold text-plum">babycon.</span>
            <button onClick={() => setOpen(false)} aria-label="Close menu">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            <p className="eyebrow text-cerulean">Shop by age</p>
            <ul className="mt-2">
              {ageLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.href} onClick={() => setOpen(false)} className="block border-b border-line py-3 text-sm text-navy">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="eyebrow mt-6 text-cerulean">Categories</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-4">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link to={`/shop?category=${category.slug}`} onClick={() => setOpen(false)} className="block py-2 text-[13px] text-navy/75">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 grid grid-cols-2 gap-2">
              <Link to="/account" onClick={() => setOpen(false)} className="btn btn-outline h-10 text-xs">
                Account
              </Link>
              <Link to="/wishlist" onClick={() => setOpen(false)} className="btn btn-outline h-10 text-xs">
                Wishlist
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
