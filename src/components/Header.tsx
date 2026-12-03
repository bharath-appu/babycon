import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ChevronRight,
  Heart,
  Home,
  LayoutGrid,
  Mail,
  Menu,
  Search,
  Settings2,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { api } from "../lib/api";
import type { Category, Collection } from "../types";
import { useShop } from "../store/shop";
import { defaultAgeGroups, loadCatalog, useCatalogVersion } from "../lib/catalog-store";

const iconClass =
  "relative flex size-9 items-center justify-center rounded-full text-navy transition-colors hover:bg-blush hover:text-berry";

const navClass =
  "rounded-full px-3 py-2 text-[12.5px] font-semibold text-navy/80 transition hover:bg-blush hover:text-berry";

const mobileLinks = [
  { label: "Home", to: "/", icon: Home },
  { label: "Shop by Age", to: "/#shop-by-age", icon: Sparkles },
  { label: "Categories", to: "/shop", icon: LayoutGrid },
  { label: "Account", to: "/account", icon: User },
  { label: "Wishlist", to: "/wishlist", icon: Heart },
  { label: "Contact Us", to: "/contact", icon: Mail },
];

export function Header() {
  const { count, setDrawerOpen, wishlist } = useShop();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [ageGroups, setAgeGroups] = useState(defaultAgeGroups);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const catalogVersion = useCatalogVersion();

  useEffect(() => {
    api<Category[]>("/api/categories").then(setCategories).catch(() => undefined);
    api<Collection[]>("/api/collections").then(setCollections).catch(() => undefined);
    loadCatalog()
      .then((catalog) => setAgeGroups(catalog.ageGroups ?? defaultAgeGroups))
      .catch(() => setAgeGroups(defaultAgeGroups));
  }, [catalogVersion]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function handleMobileNav(to: string) {
    setOpen(false);
    if (to === "/#shop-by-age") {
      if (window.location.pathname !== "/") {
        navigate("/");
        window.setTimeout(() => {
          document.getElementById("shop-by-age")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 150);
      } else {
        document.getElementById("shop-by-age")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  return (
    <header className="sticky top-0 z-40">
      <div className="overflow-hidden border-b border-line bg-blush text-navy">
        <div className="flex w-max marquee">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center gap-10 py-2.5 pr-10 text-[11px] font-semibold tracking-[0.06em]">
              <span className="text-berry">🎁 FREE SHIPPING on all orders above ₹1999</span>
              <span className="text-navy/75">✦ Welcome to the Babycon store</span>
              <span className="text-navy/75">✦ Gentle muslin · made in small batches</span>
              <span className="text-navy/75">✦ Loved by 20,000+ parents</span>
            </div>
          ))}
        </div>
      </div>

      <div className="border-b border-line bg-white/95 shadow-[0_16px_40px_-40px_rgba(23,30,69,0.55)] backdrop-blur-xl">
        <div className="container-x flex h-16 items-center gap-2 sm:h-[72px]">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>

          <Link to="/" className="group flex flex-col leading-none">
            <span className="font-display text-[26px] font-semibold tracking-tight text-plum transition group-hover:text-berry">
              babycon<span className="text-berry">.</span>
            </span>
            <span className="mt-0.5 hidden text-[8px] font-bold uppercase tracking-[0.24em] text-mauve/70 sm:block">
              Gentle beginnings
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            <NavLink
              to="/"
              className={({ isActive }) => `${navClass} ${isActive ? "bg-blush text-berry" : ""}`}
            >
              Home
            </NavLink>
            <div className="relative" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
              <button className={`${navClass} flex items-center gap-1`}>
                Shop by Age <ChevronDown className={`size-3.5 transition ${mega ? "rotate-180" : ""}`} />
              </button>
              {mega && (
                <div className="absolute left-0 top-full z-50 w-[640px] rounded-2xl border border-line bg-white p-6 shadow-2xl">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <p className="eyebrow text-cerulean">Shop by age</p>
                      <ul className="mt-3 space-y-2">
                        {ageGroups.map((item) => (
                          <li key={item.id}>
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
            <div className="group relative">
              <button className={`${navClass} flex items-center gap-1`}>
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
            <NavLink to="/collections/new-born-essentials" className={navClass}>
              Newborn Kits
            </NavLink>
            <NavLink to="/collections/newborn-comfort-combo-set" className={navClass}>
              Combos
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => `${navClass} ${isActive ? "bg-blush text-berry" : ""}`}>
              Contact
            </NavLink>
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
            <Link to="/admin" className={`${iconClass} hidden lg:flex`} aria-label="Admin studio" title="Admin studio">
              <Settings2 className="size-[18px]" />
            </Link>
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
            <div>
              <span className="font-display text-2xl font-semibold text-plum">babycon.</span>
              <span className="mt-0.5 block text-[8px] font-bold uppercase tracking-[0.24em] text-mauve/70">Gentle beginnings</span>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close menu">
              <X className="size-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <nav aria-label="Mobile navigation">
              <ul className="space-y-1">
                {mobileLinks.map(({ label, to, icon: Icon }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      onClick={(event) => {
                        if (to === "/#shop-by-age") {
                          event.preventDefault();
                          handleMobileNav(to);
                        } else {
                          setOpen(false);
                        }
                      }}
                      className="flex items-center gap-3 rounded-xl px-2 py-3 text-sm font-semibold text-navy transition hover:bg-blush hover:text-berry"
                    >
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blush text-berry">
                        <Icon className="size-4" />
                      </span>
                      <span className="flex-1">{label}</span>
                      {label === "Wishlist" && wishlist.length > 0 ? (
                        <span className="rounded-full bg-berry px-2 py-0.5 text-[10px] font-bold text-white">
                          {wishlist.length}
                        </span>
                      ) : null}
                      <ChevronRight className="size-4 text-mauve" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
