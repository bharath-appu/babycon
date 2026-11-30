import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { getCollectionBySlug, getShopProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";
import { SortSelect } from "@/components/product/sort-select";

export const instant = false;
type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

const sorts = [
  { value: "", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price ↑" },
  { value: "price-desc", label: "Price ↓" },
  { value: "rating", label: "Top rated" },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const col = await getCollectionBySlug(slug);
  if (!col) return {};
  const title = col.name;
  const description = col.description ?? `Shop ${col.name} at Babycon.`;
  return {
    title,
    description,
    alternates: { canonical: `/collections/${col.slug}` },
    openGraph: {
      title,
      description,
      url: `/collections/${col.slug}`,
      images: col.image ? [{ url: col.image, alt: col.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: col.image ? [col.image] : undefined,
    },
  };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  const { items, total, page, pages } = await getShopProducts({
    collection: slug,
    sort: one(sp.sort),
    page: one(sp.page) ? Number(one(sp.page)) : 1,
  });

  const sort = one(sp.sort) ?? "";

  const buildHref = (patch: Record<string, string | number | undefined>) => {
    const next: Record<string, string | number | undefined> = { sort, page, ...patch };
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value === undefined || value === "") continue;
      if (key === "page" && Number(value) === 1) continue;
      query.set(key, String(value));
    }
    const qs = query.toString();
    return `/collections/${slug}${qs ? `?${qs}` : ""}`;
  };

  const sortOptions = sorts.map((option) => ({
    ...option,
    href: buildHref({ sort: option.value || undefined, page: undefined }),
  }));

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-ink">
        {collection.image ? (
          <Image
            src={collection.image}
            alt={collection.name}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="object-cover opacity-55"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/60 to-ink/20" />
        <div className="container-x relative py-14 sm:py-20 lg:py-24">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/70 transition-colors hover:text-cream"
          >
            <ArrowLeft className="size-3.5" /> All products
          </Link>
          <p className="eyebrow mt-6 text-butter">
            {collection.eyebrow ?? "Collection"}
          </p>
          <h1 className="display mt-3 max-w-3xl text-[44px] text-cream sm:text-[64px] lg:text-[72px]">
            {collection.name}
          </h1>
          {collection.description && (
            <p className="mt-4 max-w-xl text-[15px] leading-[1.85] text-cream/70">
              {collection.description}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-cream/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-cream ring-1 ring-cream/20 backdrop-blur">
              <Sparkles className="size-3.5 text-butter" /> {total} {total === 1 ? "piece" : "pieces"}
            </span>
            <span className="text-[11px] text-cream/60">Free shipping over ₹999</span>
          </div>
        </div>
      </section>

      <div className="container-x py-8 sm:py-12">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="text-xs text-muted-foreground">
            Showing <span className="font-semibold text-ink">{items.length}</span> of {total}
          </p>
          <div className="no-scrollbar hidden items-center gap-1.5 overflow-x-auto sm:flex">
            {sorts.map((option) => (
              <Link
                key={option.value}
                href={buildHref({ sort: option.value || undefined, page: undefined })}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition-colors ${
                  sort === option.value
                    ? "border-ink bg-ink text-cream"
                    : "border-line bg-white text-ink/60 hover:border-ink/25 hover:text-ink"
                }`}
              >
                {option.label}
              </Link>
            ))}
          </div>
          <SortSelect value={sort} options={sortOptions} />
        </div>

        <ProductGrid products={items} />

        {pages > 1 && (
          <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-1.5">
            <Link
              href={buildHref({ page: Math.max(1, page - 1) })}
              aria-label="Previous page"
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
    </>
  );
}
