import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Leaf, Package, ShieldCheck, Truck } from "lucide-react";
import { getFeaturedCollections, getFeaturedProducts, getHomepageContent } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";
import { HeroVideo } from "@/components/home/hero-video";

export const instant = false;

export default async function HomePage() {
  const [{ banners, testimonials, faqs }, collections, products] = await Promise.all([
    getHomepageContent(),
    getFeaturedCollections(),
    getFeaturedProducts(8),
  ]);

  const hero = banners.find((b) => b.key === "hero") ?? banners[0];
  const sale = banners.find((b) => b.key === "sale-banner");

  return (
    <>
      <section className="relative overflow-hidden bg-[#f3eee6]">
        <HeroVideo poster={hero?.image ?? "/images/banners/hero-1.jpg"} />
        <div className="container-x relative z-10 flex min-h-[78svh] items-center py-16 lg:py-24">
          <div className="max-w-2xl">
            <p className="eyebrow text-clay">{hero?.eyebrow ?? "New collection"}</p>
            <h1 className="display mt-4 text-[52px] text-ink sm:text-[72px] lg:text-[88px]">
              {hero?.headline ?? "A little softness,"}
              <span className="block italic text-clay">for the very first days.</span>
            </h1>
            <p className="mt-6 max-w-lg text-[15px] leading-[1.8] text-muted-foreground sm:text-base">
              {hero?.subheadline ?? "Premium muslin, gentle cottons and heirloom-quality pieces, thoughtfully made in small batches in Chennai."}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={hero?.ctaHref ?? "/shop"} className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-forest px-7 text-[10px] uppercase tracking-[0.18em] text-cream hover:bg-forest/90">
                {hero?.ctaLabel ?? "Shop the collection"} <ArrowRight className="size-3.5" />
              </Link>
              <Link href="/collections/new-born-essentials" className="inline-flex h-11 items-center justify-center rounded-md border border-line bg-white/70 px-7 text-[10px] uppercase tracking-[0.18em] text-ink hover:bg-white">
                Newborn essentials
              </Link>
            </div>
            <p className="mt-6 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Background video · reduced-motion & missing-video fallback</p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-cream">
        <div className="container-x grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {[
            { icon: Leaf, title: "Soft on skin", text: "Muslin & gentle cottons" },
            { icon: Package, title: "Small batches", text: "Thoughtfully made" },
            { icon: Truck, title: "Free shipping", text: "On orders over ₹999" },
            { icon: ShieldCheck, title: "Secure checkout", text: "Razorpay test mode" },
          ].map((item) => (
            <div key={item.title} className="flex gap-3">
              <item.icon className="mt-0.5 size-4 shrink-0 text-clay" />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-ink">{item.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x py-16 sm:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-clay">Shop by chapter</p>
            <h2 className="display mt-3 text-[40px] text-ink sm:text-5xl">For every little moment</h2>
          </div>
          <Link href="/shop" className="hidden items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-ink hover:text-clay sm:inline-flex">
            View all <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {collections.slice(0, 4).map((col) => (
            <Link key={col.id} href={`/collections/${col.slug}`} className="group relative aspect-[3/4] overflow-hidden rounded-lg bg-sand">
              {col.image && <Image src={col.image} alt={col.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />}
              <div className="absolute inset-0 bg-gradient-to-t from-forest/55 via-forest/0 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-cream sm:p-5">
                <p className="text-[9px] uppercase tracking-[0.2em] text-cream/70">{col.eyebrow}</p>
                <p className="mt-1 font-serif text-2xl font-light sm:text-3xl">{col.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {sale && (
        <section className="bg-forest px-5 py-5 text-center text-cream">
          <p className="text-[10px] uppercase tracking-[0.22em] text-cream/70">{sale.eyebrow}</p>
          <p className="mt-1 font-serif text-2xl font-light sm:text-3xl">{sale.headline}</p>
          {sale.ctaHref && <Link href={sale.ctaHref} className="mt-2 inline-block text-[10px] uppercase tracking-[0.16em] text-clay underline-offset-4 hover:underline">{sale.ctaLabel ?? "Shop now"}</Link>}
        </section>
      )}

      <section className="container-x py-16 sm:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-clay">Most loved</p>
            <h2 className="display mt-3 text-[40px] text-ink sm:text-5xl">Bestsellers</h2>
          </div>
          <Link href="/shop?sort=bestseller" className="hidden items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-ink hover:text-clay sm:inline-flex">
            Shop all <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="mt-10">
          <ProductGrid products={products} />
        </div>
      </section>

      <section className="border-y border-line bg-[#f3eee6]">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-sand">
            <Image src="/images/banners/story.jpg" alt="Babycon story" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="max-w-xl">
            <p className="eyebrow text-clay">Our story</p>
            <h2 className="display mt-4 text-[42px] text-ink sm:text-5xl">Made slowly, with care</h2>
            <p className="mt-5 text-[15px] leading-[1.85] text-muted-foreground">
              Every Babycon piece begins with a simple question: would we want this against our own baby&apos;s skin? We work in small batches in Chennai, choosing breathable muslin, gentle cottons and finishes that feel as good as they look.
            </p>
            <p className="mt-4 text-[15px] leading-[1.85] text-muted-foreground">
              The result is clothing and essentials that soften with every wash and become part of your little one&apos;s first chapters.
            </p>
            <Link href="/shop" className="mt-8 inline-flex h-11 items-center gap-2 rounded-md bg-forest px-7 text-[10px] uppercase tracking-[0.18em] text-cream hover:bg-forest/90">
              Discover the collection <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="container-x py-16 sm:py-20">
          <p className="eyebrow text-center text-clay">Kind words</p>
          <h2 className="display mt-3 text-center text-[40px] text-ink sm:text-5xl">Loved by parents</h2>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {testimonials.slice(0, 3).map((t) => (
              <blockquote key={t.id} className="rounded-xl border border-line bg-white/60 p-6">
                <p className="font-serif text-xl leading-relaxed font-light text-ink">“{t.quote}”</p>
                <footer className="mt-5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                  {t.authorName}{t.location ? ` · ${t.location}` : ""}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {faqs.length > 0 && (
        <section className="border-t border-line bg-cream">
          <div className="container-x grid gap-10 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:py-20">
            <div>
              <p className="eyebrow text-clay">Questions</p>
              <h2 className="display mt-3 text-[40px] text-ink sm:text-5xl">Good to know</h2>
            </div>
            <div className="divide-y divide-line border-y border-line">
              {faqs.slice(0, 5).map((faq) => (
                <details key={faq.id} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl font-light text-ink">
                    {faq.question}
                    <span className="text-clay transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
