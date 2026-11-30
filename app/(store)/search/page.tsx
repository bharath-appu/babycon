import type { Metadata } from "next";
import Link from "next/link";
import { Search, Sparkles } from "lucide-react";
import { getShopProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";

export const instant = false;
export const metadata: Metadata = { title: "Search", robots: { index: false, follow: true } };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const suggestions = ["Muslin swaddle", "Romper", "Gift set", "Jabla", "Cotton", "Newborn"];

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (one(sp.q) ?? "").trim();
  const results = q
    ? await getShopProducts({
        q,
        sort: one(sp.sort),
        page: one(sp.page) ? Number(one(sp.page)) : 1,
      })
    : null;

  return (
    <>
      <section className="relative overflow-hidden border-b border-line/70 bg-gradient-to-b from-peach/60 via-cream to-cream">
        <div className="pointer-events-none absolute -top-16 left-1/2 size-72 -translate-x-1/2 rounded-full bg-blush/60 blur-3xl" />
        <div className="container-x relative py-12 text-center sm:py-16">
          <p className="eyebrow text-coral">Search</p>
          <h1 className="display mt-3 text-[42px] text-ink sm:text-[56px]">
            Find something soft
          </h1>
          <form action="/search" className="relative mx-auto mt-7 max-w-xl">
            <Search className="absolute top-1/2 left-5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              defaultValue={q}
              autoFocus
              placeholder="Search muslin, rompers, gifts…"
              aria-label="Search products"
              className="h-14 w-full rounded-full border border-line bg-white pr-28 pl-12 text-sm text-ink shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-coral/50 focus:ring-4 focus:ring-coral/10"
            />
            <button
              type="submit"
              className="absolute top-1/2 right-1.5 h-11 -translate-y-1/2 rounded-full bg-coral px-6 text-xs font-semibold text-white transition-colors hover:bg-coral-dark"
            >
              Search
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Popular
            </span>
            {suggestions.map((suggestion) => (
              <Link
                key={suggestion}
                href={`/search?q=${encodeURIComponent(suggestion)}`}
                className="chip px-3 py-1.5 text-[11px]"
              >
                {suggestion}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="container-x py-10 sm:py-14">
        {q ? (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-ink">{results?.total ?? 0}</span> results for{" "}
                <span className="font-semibold text-ink">“{q}”</span>
              </p>
              <Link
                href="/shop"
                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-coral hover:text-coral-dark"
              >
                Browse the shop
              </Link>
            </div>
            <ProductGrid products={results?.items ?? []} />
          </>
        ) : (
          <div className="mx-auto max-w-md rounded-3xl border border-dashed border-line bg-white/60 px-6 py-14 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-peach">
              <Sparkles className="size-6 text-coral" />
            </span>
            <p className="mt-4 font-serif text-2xl text-ink">Start with a little word</p>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Try “muslin swaddle”, “romper”, or “gift set” — we&apos;ll find the softest matches.
            </p>
            <Link href="/shop" className="btn-primary mt-6 h-11 px-6 text-xs">
              Browse everything
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
