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
import { Doodle } from "./Doodles";
import { Logo } from "./Logo";

const iconClass =
  "relative flex size-9 items-center justify-center rounded-full transition hover:-translate-y-0.5";

const navClass =
  "rounded-full px-3.5 py-2 text-[12.5px] font-semibold text-navy/80 transition hover:bg-blush hover:text-berry";

const fallbackSentences = [
  "FREE SHIPPING on all orders above ₹1999",
  "Welcome to the Babycon store",
  "Gentle muslin · made in small batches",
  "Loved by 20,000+ parents",
];

const mobileLinks = [
  { label: "Home", to: "/", icon: Home, hint: "Back to the beginning", tone: "bg-[#efe8ff] text-[#6449a4]" },
  { label: "Shop by Age", to: "/#shop-by-age", icon: Sparkles, hint: "Find their perfect fit", tone: "bg-[#ffe9f2] text-[#d6336c]" },
  { label: "Categories", to: "/shop", icon: LayoutGrid, hint: "Browse every little edit", tone: "bg-[#e2f6ef] text-[#0b6b58]" },
  { label: "Account", to: "/account", icon: User, hint: "Orders and details", tone: "bg-[#e3f0ff] text-[#1c6fd1]" },
  { label: "Wishlist", to: "/wishlist", icon: Heart, hint: "Your saved favourites", tone: "bg-[#ffe7e9] text-[#e13b52]" },
  { label: "Contact Us", to: "/contact", icon: Mail, hint: "We're happy to help", tone: "bg-[#fff3da] text-[#a86b00]" },
];

const chipTones = [
  "bg-[#6449a4]",
  "bg-[#d6336c]",
  "bg-[#0b6b58]",
  "bg-[#1c6fd1]",
  "bg-[#d99a06]",
  "bg-[#e0417a]",
];

export function Header() {
  const { count, setDrawerOpen, wishlist } = useShop();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [ageGroups, setAgeGroups] = useState(defaultAgeGroups);
  const [sentences, setSentences] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const catalogVersion = useCatalogVersion();

  useEffect(() => {
    api<Category[]>("/api/categories").then(setCategories).catch(() => undefined);
    api<Collection[]>("/api/collections").then(setCollections).catch(() => undefined);
    loadCatalog()
      .then((catalog) => {
        setAgeGroups(catalog.ageGroups ?? defaultAgeGroups);
        setSentences(
          (catalog.movingSentences ?? []).filter((item) => item.trim().length > 0),
        );
      })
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
              {(sentences.length ? sentences : fallbackSentences).map((sentence, index) => (
                <span key={`${copy}-${index}-${sentence}`} className={index === 0 ? "text-berry" : "text-navy/75"}>
                  {index === 0 ? "🎁" : "✦"} {sentence}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="border-b border-line bg-white/95 shadow-[0_16px_40px_-40px_rgba(23,30,69,0.55)] backdrop-blur-xl">
        <div className="container-x flex h-16 items-center gap-2 sm:h-[72px]">
          <button
            className="flex size-9 items-center justify-center rounded-full bg-blush text-berry transition hover:bg-berry hover:text-white lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>

          <Link to="/" className="group flex flex-col leading-none">
            <Logo className="h-9 transition group-hover:opacity-85 sm:h-10" />
            <span className="mt-0.5 hidden text-[8px] font-bold uppercase tracking-[0.24em] text-mauve/70 sm:block">
              Gentle beginnings
            </span>
          </Link>

          <nav className="ml-5 hidden items-center gap-1.5 lg:flex xl:ml-8 xl:gap-2.5" aria-label="Primary">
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
                <div className="absolute left-0 top-full z-50 w-[660px] overflow-hidden rounded-2xl border border-line bg-white p-7 shadow-2xl">
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <p className="eyebrow flex items-center gap-1.5 text-cerulean">
                        <Sparkles className="size-3.5 text-berry" /> Shop by age
                      </p>
                      <ul className="mt-4 space-y-1.5">
                        {ageGroups.map((item, index) => (
                          <li key={item.id}>
                            <Link
                              to={item.href}
                              className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-navy/75 transition hover:bg-blush hover:text-berry"
                            >
                              <span
                                className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${chipTones[index % chipTones.length]}`}
                              >
                                {index + 1}
                              </span>
                              {item.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="eyebrow flex items-center gap-1.5 text-cerulean">
                        <Heart className="size-3.5 text-[#d6336c]" /> Collections
                      </p>
                      <ul className="mt-4 space-y-1.5">
                        {collections.slice(0, 6).map((collection, index) => (
                          <li key={collection.slug}>
                            <Link
                              to={`/collections/${collection.slug}`}
                              className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-navy/75 transition hover:bg-blush hover:text-berry"
                            >
                              <span className={`size-2 shrink-0 rounded-full ${chipTones[index % chipTones.length]}`} />
                              {collection.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="mt-6 flex items-center justify-between rounded-xl bg-blush px-4 py-3">
                    <p className="text-xs font-semibold text-plum">Newborn hospital kits, ready to go home.</p>
                    <Link to="/collections/new-born-essentials" className="text-xs font-bold text-berry link-underline">
                      Explore
                    </Link>
                  </div>
                  <Doodle name="sparkle" className="right-3 top-3 size-6" />
                </div>
              )}
            </div>
            <div className="group relative">
              <button className={`${navClass} flex items-center gap-1`}>
                Newborn Clothing <ChevronDown className="size-3.5" />
              </button>
              <div className="invisible absolute left-0 top-full z-50 w-[560px] overflow-hidden rounded-2xl border border-line bg-white p-7 opacity-0 shadow-2xl transition group-hover:visible group-hover:opacity-100">
                <p className="eyebrow flex items-center gap-1.5 text-cerulean">
                  <LayoutGrid className="size-3.5 text-[#0b6b58]" /> Shop by clothing
                </p>
                <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5">
                  {categories.map((category, index) => (
                    <li key={category.slug}>
                      <Link
                        to={`/shop?category=${category.slug}`}
                        className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm font-medium text-navy/75 transition hover:bg-blush hover:text-berry"
                      >
                        <span className={`size-2 shrink-0 rounded-full ${chipTones[index % chipTones.length]}`} />
                        {category.name}
                      </Link>
                    </li>
                  ))}
                </ul>
                <Doodle name="heart" className="right-3 top-3 size-5" />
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
            <button
              className={`${iconClass} bg-[#efe8ff] text-[#6449a4] hover:bg-[#6449a4] hover:text-white`}
              onClick={() => setSearchOpen((value) => !value)}
              aria-label="Search"
            >
              <Search className="size-[18px]" />
            </button>
            <Link
              to="/account"
              className={`${iconClass} hidden bg-[#e3f0ff] text-[#1c6fd1] hover:bg-[#1c6fd1] hover:text-white sm:flex`}
              aria-label="Account"
            >
              <User className="size-[18px]" />
            </Link>
            <Link
              to="/wishlist"
              className={`${iconClass} hidden bg-[#ffe7e9] text-[#e13b52] hover:bg-[#e13b52] hover:text-white sm:flex`}
              aria-label="Wishlist"
            >
              <Heart className="size-[18px]" />
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-[#e13b52] text-[9px] font-bold text-white ring-2 ring-white">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <button
              className={`${iconClass} bg-[#fff3da] text-[#a86b00] hover:bg-[#a86b00] hover:text-white`}
              onClick={() => setDrawerOpen(true)}
              aria-label="Open bag"
            >
              <ShoppingBag className="size-[18px]" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex size-4 items-center justify-center rounded-full bg-[#a86b00] text-[9px] font-bold text-white ring-2 ring-white">
                  {count}
                </span>
              )}
            </button>
            <Link
              to="/admin"
              className={`${iconClass} hidden bg-[#e2f6ef] text-[#0b6b58] hover:bg-[#0b6b58] hover:text-white lg:flex`}
              aria-label="Admin studio"
              title="Admin studio"
            >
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
      <div
        className={`fixed inset-0 z-50 lg:hidden ${open ? "" : "pointer-events-none"}`}
        inert={!open}
      >
        <div
          className={`absolute inset-0 bg-plum/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <div
          className={`absolute left-0 top-0 flex h-full w-[86vw] max-w-[360px] flex-col bg-white shadow-2xl transition-transform ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="relative flex items-center justify-between overflow-hidden border-b border-line bg-[linear-gradient(135deg,#f6f0ff,#eafff7)] px-5 py-4">
            <div>
              <Logo className="h-9" />
              <span className="mt-0.5 block text-[8px] font-bold uppercase tracking-[0.24em] text-mauve/70">Gentle beginnings</span>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="flex size-9 items-center justify-center rounded-full bg-white text-berry shadow-sm transition hover:bg-berry hover:text-white"
            >
              <X className="size-5" />
            </button>
            <Doodle name="cloud" className="doodle-float -right-1 -top-2 size-9 opacity-70" />
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-mauve">
              Browse the store
            </p>
            <nav aria-label="Mobile navigation">
              <ul className="space-y-1.5">
                {mobileLinks.map(({ label, to, icon: Icon, hint, tone }) => (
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
                      className="group flex items-center gap-3 rounded-2xl border border-transparent px-2.5 py-2.5 transition hover:border-line hover:bg-blush/60"
                    >
                      <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl shadow-sm ${tone}`}>
                        <Icon className="size-[18px]" />
                      </span>
                      <span className="flex-1">
                        <span className="block text-sm font-semibold text-navy transition group-hover:text-berry">
                          {label}
                        </span>
                        <span className="block text-[11px] text-mauve">{hint}</span>
                      </span>
                      {label === "Wishlist" && wishlist.length > 0 ? (
                        <span className="rounded-full bg-[#e13b52] px-2 py-0.5 text-[10px] font-bold text-white">
                          {wishlist.length}
                        </span>
                      ) : null}
                      <ChevronRight className="size-4 text-mauve transition group-hover:translate-x-0.5 group-hover:text-berry" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[linear-gradient(135deg,#fff3da,#ffe7e9)] px-4 py-3">
              <span className="text-2xl" aria-hidden>
                🎁
              </span>
              <p className="text-[11px] font-semibold leading-snug text-navy">
                Free shipping on all orders above ₹1999
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
