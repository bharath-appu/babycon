import type { Metadata } from "next";
import { getShopProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";
import { Search } from "lucide-react";

export const instant = false;
export const metadata: Metadata = { title: "Search" };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = (one(sp.q) ?? "").trim();
  const results = q ? await getShopProducts({ q, sort: one(sp.sort), page: one(sp.page) ? Number(one(sp.page)) : 1 }) : null;

  return (
    <div className="container-x py-10 sm:py-14">
      <div className="mx-auto max-w-2xl text-center">
        <p className="eyebrow text-clay">Search</p>
        <h1 className="display mt-3 text-[44px] text-ink sm:text-6xl">Find something soft</h1>
        <form action="/search" className="relative mt-8">
          <Search className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search muslin, rompers, gifts..."
            className="h-12 w-full rounded-md border border-line bg-white pr-4 pl-11 text-sm outline-none ring-clay/30 focus:ring-3"
          />
        </form>
      </div>
      <div className="mt-12">
        {q ? (
          <>
            <p className="mb-6 text-sm text-muted-foreground">{results?.total ?? 0} results for “{q}”</p>
            <ProductGrid products={results?.items ?? []} />
          </>
        ) : (
          <p className="py-10 text-center text-sm text-muted-foreground">Try “muslin swaddle”, “romper”, or “gift set”.</p>
        )}
      </div>
    </div>
  );
}
