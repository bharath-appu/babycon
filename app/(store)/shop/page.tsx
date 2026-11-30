import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, SlidersHorizontal, Sparkles } from "lucide-react";
import { getActiveCategories, getAllCollections, getShopProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";
import { SortSelect } from "@/components/product/sort-select";

export const instant = false;
export const metadata: Metadata = {
  title: "Shop",
  description: "Shop premium baby essentials from Babycon — soft muslin, gentle cottons and heirloom-quality pieces.",
  alternates: { canonical: "/shop" },
  openGraph: {
    title: "Shop premium baby essentials | Babycon",
    description: "Soft muslin, gentle cottons and heirloom-quality pieces for your little one's first chapters.",
    url: "/shop",
    images: ["/images/banners/hero-1.jpg"],
  },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const sorts = [
  { value: "", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price ↑" },
  { value: "price-desc", label: "Price ↓" },
  { value: "rating", label: "Top rated" },
];

const priceBands = [
  { label: "Under ₹500", min: undefined, max: 500 },
  { label: "₹500 – ₹999", min: 500, max: 999 },
  { label: "₹1,000 – ₹1,999", min: 1000, max: 1999 },
  { label: "₹2,000 & above", min: 2000, max: undefined },
];

export default async function ShopPage({ searchParams }: Props) {
  const sp = await searchParams;
  const filters = {
    q: one(sp.q),
    category: one(sp.category),
    collection: one(sp.collection),
    sort: one(sp.sort),
    min: one(sp.min) ? Number(one(sp.min)) : undefined,
    max: one(sp.max) ? Number(one(sp.max)) : undefined,
    page: one(sp.page) ? Number(one(sp.page)) : 1,
  };

  const [{ items, total, page, pages }, categories, collections] = await Promise.all([
    getShopProducts(filters),
    getActiveCategories(),
    getAllCollections(),
  ]);

  const buildHref = (patch: Record<string, string | number | undefined>) => {
    const next: Record<string, string | number | undefined> = {
      q: filters.q,
      category: filters.category,
      collection: filters.collection,
      sort: filters.sort,
      min: filters.min,
      max: filters.max,
      page: filters.page,
      ...patch,
    };
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value === undefined || value === "" || value === null) continue;
      if (key === "page" && Number(value) === 1) continue;
      params.set(key, String(value));
    }
    const qs = params.toString();
    return `/shop${qs ? `?${qs}` : ""}`;
  };

  const activeCategory = categories.find((c) => c.slug === filters.category);
  const activeCollection = collections.find((c) => c.slug === filters.collection);
  const heading = activeCategory?.name ?? activeCollection?.name ?? "All soft things";
  const hasFilters = Boolean(
    filters.category || filters.collection || filters.q || filters.sort || filters.min !== undefined || filters.max !== undefined,
  );
  const sortOptions = sorts.map((sort) => ({
    ...sort,
    href: buildHref({ sort: sort.value || undefined, page: undefined }),
  }));

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-line/70 bg-gradient-to-b from-peach/50 via-cream to-cream">
        <div className="pointer-events-none absolute -top-16 right-0 size-64 rounded-full bg-mint/70 blur-3xl" />
        <div className="container-x relative py-10 sm:py-14">
          <p className="eyebrow text-coral">
            {filters.q ? "Search results" : "The shop"}
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="display text-[42px] text-ink sm:text-[58px]">
                {filters.q ? (
                  <>Results for <span className="italic text-coral">“{filters.q}”</span></>
                ) : (
                  <>{heading}</>
                )}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {total} {total === 1 ? "piece" : "pieces"} across muslin, gentle cotton and everyday
                newborn layers — made in small batches.
              </p>
            </div>
            <div className="hidden items-center gap-2 rounded-full bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink shadow-sm ring-1 ring-line sm:inline-flex">
              <Sparkles className="size-3.5 text-coral" /> Free shipping over ₹999
            </div>
          </div>
        </div>
      </section>

      {/* ── Category chips ───────────────────────────────────────── */}
      <div className="sticky top-24 z-20 border-b border-line/70 bg-cream/95 backdrop-blur-xl sm:top-28">
        <div className="container-x no-scrollbar flex items-center gap-2 overflow-x-auto py-3">
          <Link
            href={buildHref({ category: undefined, collection: undefined, page: undefined })}
            className={`chip shrink-0 ${!filters.category && !filters.collection ? "border-ink bg-ink text-cream hover:border-ink hover:text-cream" : ""}`}
          >
            All
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={buildHref({ category: category.slug, collection: undefined, page: undefined })}
              className={`chip shrink-0 ${filters.category === category.slug ? "border-ink bg-ink text-cream hover:border-ink hover:text-cream" : ""}`}
            >
              {category.name}
              <span className="text-[10px] opacity-55">{category._count.products}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="container-x py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr] lg:gap-10">
          {/* ── Filter rail ─────────────────────────────────────── */}
          <aside className="hidden lg:block">
            <div className="sticky top-44 space-y-7">
              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  <SlidersHorizontal className="size-3.5 text-coral" /> Filters
                </p>
                {hasFilters && (
                  <Link
                    href="/shop"
                    className="text-[11px] text-muted-foreground underline-offset-4 hover:text-coral hover:underline"
                  >
                    Clear
                  </Link>
                )}
              </div>

              <FilterGroup title="Collection">
                <FilterLink
                  href={buildHref({ collection: undefined, page: undefined })}
                  active={!filters.collection}
                >
                  All collections
                </FilterLink>
                {collections.map((collection) => (
                  <FilterLink
                    key={collection.id}
                    href={buildHref({ collection: collection.slug, page: undefined })}
                    active={filters.collection === collection.slug}
                  >
                    {collection.name}
                  </FilterLink>
                ))}
              </FilterGroup>

              <FilterGroup title="Price">
                <FilterLink
                  href={buildHref({ min: undefined, max: undefined, page: undefined })}
                  active={filters.min === undefined && filters.max === undefined}
                >
                  Any price
                </FilterLink>
                {priceBands.map((band) => (
                  <FilterLink
                    key={band.label}
                    href={buildHref({
                      min: band.min,
                      max: band.max,
                      page: undefined,
                    })}
                    active={filters.min === band.min && filters.max === band.max}
                  >
                    {band.label}
                  </FilterLink>
                ))}
              </FilterGroup>

              <div className="rounded-2xl bg-peach/60 p-4">
                <p className="font-serif text-xl text-ink">Not sure where to start?</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-ink/60">
                  Our newborn essentials bundle covers the first tiny days.
                </p>
                <Link href="/collections/new-born-essentials" className="btn-dark mt-3 h-9 w-full text-[11px]">
                  Explore newborn
                </Link>
              </div>
            </div>
          </aside>

          {/* ── Results ─────────────────────────────────────────── */}
          <div className="min-w-0">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Showing <span className="font-semibold text-ink">{items.length}</span> of {total}
                {activeCategory ? ` in ${activeCategory.name}` : activeCollection ? ` in ${activeCollection.name}` : ""}
              </p>
              <div className="no-scrollbar hidden items-center gap-1.5 overflow-x-auto sm:flex">
                {sorts.map((sort) => (
                  <Link
                    key={sort.value}
                    href={buildHref({ sort: sort.value || undefined, page: undefined })}
                    className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition-colors ${
                      (filters.sort ?? "") === sort.value
                        ? "border-ink bg-ink text-cream"
                        : "border-line bg-white text-ink/60 hover:border-ink/25 hover:text-ink"
                    }`}
                  >
                    {sort.label}
                  </Link>
                ))}
              </div>
              <SortSelect value={filters.sort ?? ""} options={sortOptions} />
            </div>

            <ProductGrid products={items} />

            {pages > 1 && (
              <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-1.5">
                <Link
                  href={buildHref({ page: Math.max(1, page - 1) })}
                  aria-label="Previous page"
                  aria-disabled={page === 1}
                  className={`flex size-10 items-center justify-center rounded-full border text-sm transition ${
                    page === 1
                      ? "pointer-events-none border-line text-muted-foreground/40"
                      : "border-line bg-white text-ink hover:border-ink/30"
                  }`}
                >
                  <ChevronLeft className="size-4" />
                </Link>
                {Array.from({ length: pages }, (_, index) => index + 1).map((p) => (
                  <Link
                    key={p}
                    href={buildHref({ page: p })}
                    aria-current={p === page ? "page" : undefined}
                    className={`flex size-10 items-center justify-center rounded-full text-sm font-semibold transition ${
                      p === page
                        ? "bg-coral text-white"
                        : "border border-line bg-white text-ink/70 hover:border-ink/30 hover:text-ink"
                    }`}
                  >
                    {p}
                  </Link>
                ))}
                <Link
                  href={buildHref({ page: Math.min(pages, page + 1) })}
                  aria-label="Next page"
                  aria-disabled={page === pages}
                  className={`flex size-10 items-center justify-center rounded-full border text-sm transition ${
                    page === pages
                      ? "pointer-events-none border-line text-muted-foreground/40"
                      : "border-line bg-white text-ink hover:border-ink/30"
                  }`}
                >
                  <ChevronRight className="size-4" />
                </Link>
              </nav>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {title}
      </p>
      <ul className="mt-2.5 space-y-1">{children}</ul>
    </div>
  );
}

function FilterLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className={`block rounded-lg px-2 py-1.5 text-[13px] transition-colors ${
          active
            ? "bg-white font-semibold text-coral shadow-sm ring-1 ring-line"
            : "text-ink/65 hover:bg-white/60 hover:text-ink"
        }`}
      >
        {children}
      </Link>
    </li>
  );
}
