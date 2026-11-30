import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Leaf,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { api } from "../lib/api";
import type { HomeData } from "../types";
import { ProductCard } from "../components/ProductCard";
import { assetUrl } from "../lib/assets";

const fallbackImages = [
  "/images/collections/collection-size-0-6m.jpg",
  "/images/collections/collection-size-6-12m.jpg",
  "/images/collections/collection-baby-girl.jpg",
  "/images/collections/collection-baby-boy.jpg",
  "/images/collections/collection-accessories.jpg",
];

const ages = [
  { label: "NB – 3M", sub: "Newborn", image: fallbackImages[0] },
  { label: "3 – 6 M", sub: "Little rolls", image: fallbackImages[1] },
  { label: "6 – 12 M", sub: "Sitting up", image: fallbackImages[2] },
  { label: "1 – 2 Y", sub: "First steps", image: fallbackImages[3] },
  { label: "2 – 3 Y", sub: "Toddler days", image: fallbackImages[4] },
];

const highlights = [
  { icon: BadgeCheck, title: "Premium quality", text: "Muslin & gentle cottons" },
  { icon: Leaf, title: "Baby-safe fabrics", text: "Skin-friendly, breathable" },
  { icon: Truck, title: "Quick dispatch", text: "Within 24–48 hours" },
  { icon: ShieldCheck, title: "Easy returns", text: "7-day replacement" },
];

export function Home() {
  const [data, setData] = useState<HomeData | null>(null);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    api<HomeData>("/api/home").then(setData).catch(() => undefined);
  }, []);

  const categories = data?.categories ?? [];
  const collections = data?.collections ?? [];
  const top = data?.topSelling ?? [];

  return (
    <>
      {/* Age circles */}
      <section className="border-b border-line bg-white">
        <div className="container-x flex items-start justify-between gap-3 overflow-x-auto py-5 no-scrollbar sm:justify-center sm:gap-10">
          {ages.map((age) => (
            <Link key={age.label} to="/shop" className="group flex w-[72px] shrink-0 flex-col items-center text-center sm:w-[92px]">
              <span className="size-[62px] overflow-hidden rounded-full border-2 border-blush ring-2 ring-white transition group-hover:border-rose sm:size-[76px]">
                <img src={assetUrl(age.image)} alt={age.label} className="size-full object-cover" />
              </span>
              <span className="mt-1.5 text-[10px] font-bold uppercase tracking-wide text-plum">{age.label}</span>
              <span className="text-[9px] text-mauve">{age.sub}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Hero video */}
      <section className="container-x mt-5">
        <div className="relative isolate overflow-hidden rounded-[1.5rem] bg-plum">
          <div className="relative h-[58svh] min-h-[380px] w-full sm:h-[62svh] lg:h-[600px]">
            <video
              className="absolute inset-0 size-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster={assetUrl("/images/banners/hero-1.jpg")}
            >
              <source src={assetUrl("/videos/hero.mp4")} type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(45,25,38,0.72),rgba(45,25,38,0.2)_62%,transparent)]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(45,25,38,0.55),transparent_55%)]" />

            <div className="relative flex h-full flex-col justify-end p-6 sm:justify-center sm:p-10 lg:p-14">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur">
                <Sparkles className="size-3.5" /> Gentle beginnings
              </span>
              <h1 className="mt-4 max-w-xl text-[40px] leading-[1.02] text-white sm:text-[58px] lg:text-[68px]">
                Softness for the <span className="italic text-rose">very first days.</span>
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
                Premium muslin, gentle cottons and heirloom-quality pieces, thoughtfully made in small
                batches for your little one.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <Link to="/shop" className="btn btn-cerulean">
                  Shop the collection <ArrowRight className="size-4" />
                </Link>
                <Link to="/collections/new-born-essentials" className="btn bg-white/90 text-plum hover:bg-white">
                  Newborn hospital kits
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-white/80">
                <span className="flex items-center gap-1.5">
                  <Star className="size-3.5 fill-gold text-gold" /> 4.9 · 20,000+ parents
                </span>
                <span>Free shipping over ₹1999</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category grid */}
      <section className="container-x py-12">
        <div className="text-center">
          <p className="eyebrow text-cerulean">Explore by category</p>
          <h2 className="mt-2 text-[32px] text-plum sm:text-[40px]">Little things, big love</h2>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {categories.slice(0, 8).map((category, index) => (
            <Link
              key={category.id}
              to={`/shop?category=${category.slug}`}
              className="group text-center"
            >
              <span className="block aspect-square overflow-hidden rounded-2xl bg-blush">
                <img
                  src={assetUrl(category.image ?? fallbackImages[index % fallbackImages.length])}
                  alt={category.name}
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </span>
              <span className="mt-2 block text-[11px] font-semibold leading-tight text-navy group-hover:text-berry sm:text-xs">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Offer banner */}
      <section className="container-x">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-[linear-gradient(110deg,#f8eaf0,#f2d9e3_55%,#e8eef5)] px-6 py-8 sm:px-10 sm:py-10">
          <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/40 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="eyebrow text-berry">Combo offers</p>
              <h2 className="mt-2 max-w-lg text-[28px] text-plum sm:text-[36px]">
                Newborn hospital kits, ready to go home.
              </h2>
              <p className="mt-2 max-w-md text-sm text-mauve">
                Everything you need for the first tiny days, bundled with love and a little saving.
              </p>
            </div>
            <Link to="/collections/new-born-essentials" className="btn btn-primary shrink-0">
              Shop kits <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="container-x py-12">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {highlights.map((item) => (
            <div key={item.title} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blush">
                <item.icon className="size-5 text-berry" />
              </span>
              <div>
                <p className="text-[12px] font-bold text-plum">{item.title}</p>
                <p className="text-[11px] text-mauve">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top selling */}
      <section className="bg-blush/60 py-12">
        <div className="container-x">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-cerulean">Most loved</p>
              <h2 className="mt-1.5 text-[32px] text-plum sm:text-[40px]">Top selling</h2>
            </div>
            <Link to="/shop" className="hidden items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-plum hover:text-berry sm:flex">
              Shop all <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 lg:grid-cols-6">
            {top.map((product, index) => (
              <ProductCard key={product.id} product={product} rank={index + 1} />
            ))}
          </div>
        </div>
      </section>

      {/* Achievements */}
      <section className="container-x py-12">
        <div className="rounded-[1.5rem] bg-navy px-6 py-8 text-center text-white sm:px-10">
          <p className="eyebrow text-rose">Our little milestones</p>
          <h2 className="mt-2 text-[26px] text-white sm:text-[34px]">Trusted by parents, everywhere</h2>
          <div className="mt-6 grid grid-cols-3 gap-4">
            {[
              { value: "20K+", label: "Happy customers" },
              { value: "6+", label: "Years of care" },
              { value: "12+", label: "Countries reached" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl text-rose sm:text-4xl">{stat.value}</p>
                <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-white/60">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured collections */}
      <section className="container-x pb-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-cerulean">Shop by moment</p>
            <h2 className="mt-1.5 text-[32px] text-plum sm:text-[40px]">For every little first</h2>
          </div>
          <Link to="/shop" className="hidden items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-plum hover:text-berry sm:flex">
            View all <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {collections.slice(0, 4).map((collection) => (
            <Link key={collection.id} to={`/collections/${collection.slug}`} className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-blush">
              {collection.image ? (
                <img src={assetUrl(collection.image)} alt={collection.name} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-plum/75 via-plum/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <p className="text-[9px] uppercase tracking-[0.16em] text-white/70">{collection.eyebrow ?? "Collection"}</p>
                <p className="mt-0.5 font-display text-xl">{collection.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-x pb-12">
        <div className="text-center">
          <p className="eyebrow text-cerulean">Kind words</p>
          <h2 className="mt-1.5 text-[32px] text-plum sm:text-[40px]">Loved by parents</h2>
        </div>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {(data?.testimonials ?? []).slice(0, 3).map((testimonial) => (
            <blockquote key={testimonial.id} className="card p-5">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="size-3.5 fill-gold text-gold" />
                ))}
              </div>
              <p className="mt-3 font-display text-lg leading-snug text-plum">“{testimonial.quote}”</p>
              <footer className="mt-4 text-[10px] font-bold uppercase tracking-[0.12em] text-mauve">
                {testimonial.authorName}
                {testimonial.location ? ` · ${testimonial.location}` : ""}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="container-x pb-4">
        <div className="rounded-[1.5rem] bg-plum px-6 py-9 text-center sm:px-10">
          <p className="eyebrow text-rose">Subscribe for updates</p>
          <h2 className="mt-2 text-[28px] text-white sm:text-[34px]">Soft little updates, straight to you.</h2>
          <p className="mt-2 text-sm text-white/65">10% off your first order, plus early access to new batches.</p>
          <form
            className="mx-auto mt-5 flex max-w-md flex-col gap-2 sm:flex-row"
            onSubmit={async (event) => {
              event.preventDefault();
              if (!email.includes("@")) return;
              try {
                await api("/api/newsletter", { method: "POST", body: JSON.stringify({ email }) });
                setSubscribed(true);
                setEmail("");
              } catch {
                setSubscribed(false);
              }
            }}
          >
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Your email address"
              className="h-11 flex-1 rounded-full border border-white/20 bg-white/10 px-4 text-sm text-white outline-none placeholder:text-white/50 focus:border-rose"
            />
            <button type="submit" className="btn bg-white text-plum hover:bg-rose">
              {subscribed ? "Subscribed ✓" : "Subscribe"}
            </button>
          </form>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-x py-12">
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow text-cerulean">Good to know</p>
            <h2 className="mt-1.5 text-[30px] text-plum">Questions, answered.</h2>
            <p className="mt-2 max-w-sm text-sm text-mauve">
              Fabric, fit, delivery and returns — the little things, made simple.
            </p>
          </div>
          <div className="divide-y divide-line">
            {(data?.faqs ?? []).slice(0, 5).map((faq) => (
              <details key={faq.id} className="group py-3.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-navy">
                  {faq.question}
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blush text-berry transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-2 text-[13px] leading-relaxed text-mauve">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {data === null && (
        <div className="container-x pb-10 text-center text-sm text-mauve">Loading the soft things…</div>
      )}
    </>
  );
}
