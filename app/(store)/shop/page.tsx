import type { Metadata } from "next";
import Link from "next/link";
import { getActiveCategories, getAllCollections, getShopProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";

export const instant = false;
export const metadata: Metadata = { title: "Shop", description: "Shop premium baby essentials from Babycon." };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const sorts = [
  { value: "", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Top rated" },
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

  const buildHref = (patch: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const next = { ...filters, ...patch } as Record<string, unknown>;
    for (const [k, v] of Object.entries(next)) {
      if (v === undefined || v === "" || v === null || k === "page" && v === 1) continue;
      if (k === "page" && patch.page === undefined) continue;
      params.set(k, String(v));
    }
    const qs = params.toString();
    return `/shop${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="container-x py-10 sm:py-14">
      <div className="max-w-2xl">
        <p className="eyebrow text-clay">The shop</p>
        <h1 className="display mt-3 text-[44px] text-ink sm:text-6xl">Soft essentials, thoughtfully made</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{total} pieces across muslin, cotton and everyday newborn layers.</p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-8 lg:sticky lg:top-28 lg:self-start">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink/55">Category</p>
            <ul className="mt-3 space-y-1.5">
              <li><Link href={buildHref({ category: undefined, page: undefined })} className={`text-sm ${!filters.category ? "text-clay" : "text-muted-foreground hover:text-ink"}`}>All categories</Link></li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={buildHref({ category: c.slug, page: undefined })} className={`text-sm ${filters.category === c.slug ? "text-clay" : "text-muted-foreground hover:text-ink"}`}>
                    {c.name} <span className="text-xs opacity-60">({c._count.products})</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink/55">Collection</p>
            <ul className="mt-3 space-y-1.5">
              <li><Link href={buildHref({ collection: undefined, page: undefined })} className={`text-sm ${!filters.collection ? "text-clay" : "text-muted-foreground hover:text-ink"}`}>All collections</Link></li>
              {collections.map((c) => (
                <li key={c.id}>
                  <Link href={buildHref({ collection: c.slug, page: undefined })} className={`text-sm ${filters.collection === c.slug ? "text-clay" : "text-muted-foreground hover:text-ink"}`}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          {(filters.category || filters.collection || filters.q || filters.sort) && (
            <Link href="/shop" className="inline-block text-[11px] uppercase tracking-[0.14em] text-muted-foreground underline-offset-4 hover:text-ink hover:underline">Clear filters</Link>
          )}
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
            <p className="text-sm text-muted-foreground">Showing {items.length} of {total}</p>
            <div className="flex flex-wrap gap-2">
              {sorts.map((s) => (
                <Link key={s.value} href={buildHref({ sort: s.value || undefined, page: undefined })} className={`rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] ${(filters.sort ?? "") === s.value ? "border-forest bg-forest text-cream" : "border-line text-muted-foreground hover:border-ink/30 hover:text-ink"}`}>
                  {s.label}
                </Link>
              ))}
            </div>
          </div>

          <ProductGrid products={items} />

          {pages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <Link key={p} href={buildHref({ page: p === 1 ? undefined : String(p) })} className={`flex h-10 w-10 items-center justify-center rounded-md text-sm ${p === page ? "bg-forest text-cream" : "border border-line text-muted-foreground hover:text-ink"}`}>
                  {p}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
