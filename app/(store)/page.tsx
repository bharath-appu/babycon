import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Baby, Heart, Leaf, Package, Play, ShieldCheck, Sparkles, Star, Truck } from "lucide-react";
import {
  getFeaturedCollections,
  getFeaturedProducts,
  getHomepageContent,
  getNewProducts,
} from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";
import { HeroVideo } from "@/components/home/hero-video";

export const instant = false;

export default async function HomePage() {
  const [{ banners, testimonials, faqs }, collections, products, newProducts] = await Promise.all([
    getHomepageContent(),
    getFeaturedCollections(),
    getFeaturedProducts(8),
    getNewProducts(4),
  ]);

  const hero = banners.find((b) => b.key === "hero") ?? banners[0];
  const sale = banners.find((b) => b.key === "sale-banner");

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden bg-cream lg:min-h-[88svh] lg:bg-sand">
        {/* Mobile: dedicated video banner. Desktop: full-bleed background. */}
        <div className="relative h-[46svh] min-h-[320px] w-full overflow-hidden bg-sand lg:absolute lg:inset-0 lg:h-full lg:min-h-0">
          <HeroVideo poster={hero?.image ?? "/images/banners/hero-1.jpg"} />
          <div className="pointer-events-none absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink/75 shadow-sm ring-1 ring-white/70 backdrop-blur lg:hidden">
            <Play className="size-3 fill-coral text-coral" /> Softness in motion
          </div>
          {/* Mobile front banner: both actions sit on the video, above the fold. */}
          <div className="absolute inset-x-0 bottom-0 z-10 flex gap-2 p-4 sm:bottom-3 sm:p-6 lg:hidden">
            <Link href="/shop" className="btn-primary h-11 flex-1 px-3 text-[13px] shadow-lg">
              Shop the collection <ArrowRight className="size-4 shrink-0" />
            </Link>
            <Link
              href="/collections/new-born-essentials"
              className="btn-soft h-11 flex-1 bg-white/95 px-3 text-[13px] shadow-lg backdrop-blur"
            >
              Newborn essentials
            </Link>
          </div>
        </div>

        <div className="container-x relative pb-10 lg:flex lg:min-h-[88svh] lg:flex-col lg:justify-center lg:py-20">
          <div className="-mt-9 max-w-2xl rounded-[1.75rem] bg-cream p-5 shadow-[0_30px_60px_-40px_rgba(43,33,24,0.45)] ring-1 ring-line/70 sm:-mt-12 sm:p-8 lg:mt-0 lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0">
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-coral shadow-sm ring-1 ring-line sm:text-[11px]">
              <Sparkles className="size-3.5" />
              New season · small batch
            </span>
            <h1 className="display mt-4 text-[38px] text-ink sm:mt-5 sm:text-[64px] lg:text-[78px]">
              Softness for the
              <span className="block italic text-coral">very first days.</span>
            </h1>
            <p className="mt-3 max-w-xl text-[14px] leading-[1.7] text-ink/65 sm:mt-5 sm:text-base sm:leading-[1.85]">
              Premium muslin and gentle cottons, thoughtfully made in small batches in Chennai.
            </p>

            {/* Desktop keeps the CTAs in the copy; small screens use the banner above. */}
            <div className="mt-7 hidden flex-row gap-3 lg:flex">
              <Link href="/shop" className="btn-primary">
                Shop the collection <ArrowRight className="size-4" />
              </Link>
              <Link href="/collections/new-born-essentials" className="btn-soft bg-white/80 backdrop-blur">
                Newborn essentials
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 sm:mt-8 sm:gap-x-6 sm:gap-y-3">
              <div className="flex items-center gap-2">
                <div className="hidden -space-x-2 sm:flex">
                  {["/images/products/muslin-cloth-1-1.jpg", "/images/products/muslin-swaddle-1.jpg", "/images/collections/collection-baby-girl.jpg"].map((src) => (
                    <span key={src} className="relative size-8 overflow-hidden rounded-full ring-2 ring-cream">
                      <Image src={src} alt="" fill sizes="32px" className="object-cover" />
                    </span>
                  ))}
                </div>
                <div className="text-xs">
                  <span className="flex items-center gap-1 font-semibold text-ink">
                    <Star className="size-3.5 fill-butter text-butter" /> 4.9
                  </span>
                  <span className="text-ink/60">Loved by 20,000+ parents</span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-ink/60">
                <Truck className="size-4 text-coral" /> Free shipping over ₹999
              </div>
            </div>
          </div>

          {/* Floating trust cards over the video (desktop) */}
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] lg:block">
            <div className="absolute top-10 right-2 rounded-full bg-butter px-4 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-ink shadow-md xl:right-6">
              Newborn → 2 years
            </div>
            <div className="absolute right-2 bottom-12 w-48 rounded-2xl bg-white/90 p-4 shadow-xl ring-1 ring-line backdrop-blur-md xl:right-8">
              <span className="flex size-9 items-center justify-center rounded-full bg-mint">
                <Leaf className="size-4 text-forest" />
              </span>
              <p className="mt-2.5 text-sm font-semibold text-ink">Gentle on skin</p>
              <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                Muslin & bio-washed cotton
              </p>
            </div>
            <div className="absolute right-56 bottom-28 hidden items-center gap-2 rounded-full bg-cream/85 px-4 py-2 text-[11px] font-semibold text-ink shadow-sm ring-1 ring-line backdrop-blur xl:flex">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-coral opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-coral" />
              </span>
              Made softly, in motion
            </div>
          </div>
        </div>
      </section>

      {/* ── Benefits strip ───────────────────────────────────────── */}
      <section className="container-x pt-6 sm:pt-8">
        <div className="grid grid-cols-2 gap-4 rounded-3xl border border-line bg-white/80 p-5 shadow-sm sm:p-6 lg:grid-cols-4">
          {[
            { icon: Leaf, title: "Soft on skin", text: "Muslin & gentle cottons" },
            { icon: Package, title: "Small batches", text: "Thoughtfully made" },
            { icon: Truck, title: "Free shipping", text: "On orders over ₹999" },
            { icon: ShieldCheck, title: "Easy returns", text: "7-day replacement" },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-peach">
                <item.icon className="size-5 text-coral" />
              </span>
              <div>
                <p className="text-[12px] font-semibold text-ink">{item.title}</p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Shop by moment ───────────────────────────────────────── */}
      <section className="container-x py-16 sm:py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-coral">Shop by moment</p>
            <h2 className="display mt-2 text-[38px] text-ink sm:text-[48px]">For every little first</h2>
          </div>
          <Link href="/shop" className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink hover:text-coral sm:inline-flex">
            View all <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {collections.slice(0, 4).map((col) => (
            <Link key={col.id} href={`/collections/${col.slug}`} className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-sand ring-1 ring-line">
              {col.image && (
                <Image src={col.image} alt={col.name} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/5 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-cream">
                <p className="text-[9px] uppercase tracking-[0.18em] text-cream/70">{col.eyebrow ?? `${col._count.products} pieces`}</p>
                <p className="mt-1 font-serif text-2xl">{col.name}</p>
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-cream/90">
                  Shop now <ArrowRight className="size-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Bestsellers ──────────────────────────────────────────── */}
      <section className="bg-white/60 py-16 sm:py-20">
        <div className="container-x">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-coral">Most loved</p>
              <h2 className="display mt-2 text-[38px] text-ink sm:text-[48px]">Bestsellers</h2>
            </div>
            <Link href="/shop?sort=bestseller" className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink hover:text-coral sm:inline-flex">
              Shop all <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-8">
            <ProductGrid products={products} />
          </div>
        </div>
      </section>

      {/* ── Offer banner ─────────────────────────────────────────── */}
      <section className="container-x py-16 sm:py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-peach via-blush to-butter/70 px-6 py-10 sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -top-10 -right-10 size-52 rounded-full bg-white/40 blur-2xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-coral">
                {sale?.eyebrow ?? "Limited pieces, softly reduced"}
              </p>
              <h2 className="display mt-3 max-w-xl text-[38px] text-ink sm:text-[52px]">
                {sale?.headline ?? "Little luxuries, kinder prices."}
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/65">
                Up to 30% off on our most-loved muslin, swaddles and gift sets — while the batch lasts.
              </p>
              <Link href={sale?.ctaHref ?? "/collections/special-offers"} className="btn-dark mt-6">
                {sale?.ctaLabel ?? "Shop the sale"} <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="relative hidden aspect-[5/4] overflow-hidden rounded-2xl ring-1 ring-white/50 lg:block">
              <Image src="/images/banners/hero-3.jpg" alt="Babycon special offers" fill sizes="40vw" className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* ── New arrivals ─────────────────────────────────────────── */}
      <section className="container-x pb-16 sm:pb-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-coral">Just landed</p>
            <h2 className="display mt-2 text-[38px] text-ink sm:text-[48px]">New arrivals</h2>
          </div>
          <Link href="/shop?sort=newest" className="hidden items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink hover:text-coral sm:inline-flex">
            See what&apos;s new <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="mt-8">
          <ProductGrid products={newProducts} />
        </div>
      </section>

      {/* ── Story ────────────────────────────────────────────────── */}
      <section className="border-y border-line bg-[#f7ece1]">
        <div className="container-x grid gap-10 py-16 lg:grid-cols-2 lg:items-center lg:py-20">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-sand ring-1 ring-line">
            <Image src="/images/banners/story.jpg" alt="Babycon story" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            <div className="absolute bottom-4 left-4 rounded-2xl bg-white/90 px-4 py-3 shadow-md backdrop-blur">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">
                <Heart className="size-3.5 fill-coral text-coral" /> Made with care
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">Chennai · small batch</p>
            </div>
          </div>
          <div className="max-w-xl">
            <p className="eyebrow text-coral">Our story</p>
            <h2 className="display mt-3 text-[40px] text-ink sm:text-[50px]">Made slowly, with care</h2>
            <p className="mt-5 text-[15px] leading-[1.85] text-muted-foreground">
              Every Babycon piece begins with a simple question: would we want this against our own baby&apos;s skin? We work in small batches in Chennai, choosing breathable muslin, gentle cottons and finishes that feel as good as they look.
            </p>
            <p className="mt-4 text-[15px] leading-[1.85] text-muted-foreground">
              The result is clothing and essentials that soften with every wash and become part of your little one&apos;s first chapters.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { value: "104", label: "little pieces" },
                { value: "4.9★", label: "parent rating" },
                { value: "20k+", label: "happy homes" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white/70 p-3 text-center ring-1 ring-line">
                  <p className="font-serif text-2xl text-ink">{stat.value}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
            <Link href="/shop" className="btn-primary mt-7">
              Discover the collection <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ── Reviews ──────────────────────────────────────────────── */}
      {testimonials.length > 0 && (
        <section className="container-x py-16 sm:py-20">
          <div className="text-center">
            <p className="eyebrow text-coral">Kind words</p>
            <h2 className="display mt-2 text-[38px] text-ink sm:text-[48px]">Loved by parents</h2>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-ink ring-1 ring-line">
              <Star className="size-4 fill-butter text-butter" /> 4.9 average · 20,000+ families
            </div>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {testimonials.slice(0, 3).map((testimonial) => (
              <blockquote key={testimonial.id} className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="size-4 fill-butter text-butter" />
                  ))}
                </div>
                <p className="mt-4 font-serif text-xl leading-relaxed text-ink">“{testimonial.quote}”</p>
                <footer className="mt-5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <span className="flex size-8 items-center justify-center rounded-full bg-peach text-xs font-bold text-coral">
                    {testimonial.authorName.charAt(0)}
                  </span>
                  {testimonial.authorName}{testimonial.location ? ` · ${testimonial.location}` : ""}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* ── FAQ ──────────────────────────────────────────────────── */}
      {faqs.length > 0 && (
        <section className="container-x pb-20">
          <div className="rounded-[2rem] border border-line bg-white/70 p-6 sm:p-10 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p className="eyebrow text-coral">Questions</p>
                <h2 className="display mt-2 text-[36px] text-ink sm:text-[44px]">Good to know</h2>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Everything about fabric, fit, delivery and returns — answered simply.
                </p>
                <Link href="/shop" className="mt-5 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-coral hover:text-coral-dark">
                  Still curious? Shop the collection <ArrowRight className="size-3.5" />
                </Link>
              </div>
              <div className="divide-y divide-line">
                {faqs.slice(0, 5).map((faq) => (
                  <details key={faq.id} className="group py-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-semibold text-ink">
                      {faq.question}
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sand text-coral transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Closing CTA ──────────────────────────────────────────── */}
      <section className="container-x pb-4">
        <div className="flex flex-col items-center justify-between gap-5 rounded-[2rem] bg-forest px-6 py-10 text-center sm:px-12 lg:flex-row lg:text-left">
          <div>
            <p className="flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-butter lg:justify-start">
              <Baby className="size-4" /> Gentle beginnings
            </p>
            <h2 className="display mt-2 text-[32px] text-cream sm:text-[40px]">Soft pieces for the first tiny days.</h2>
            <p className="mt-2 text-sm text-cream/65">Free shipping over ₹999 · easy 7-day replacement.</p>
          </div>
          <Link href="/shop" className="btn-primary shrink-0">
            Shop all essentials <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
