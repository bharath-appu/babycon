import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getCollectionBySlug, getShopProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/product/product-grid";

export const instant = false;
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const col = await getCollectionBySlug(slug);
  if (!col) return {};
  return { title: col.name, description: col.description ?? `Shop ${col.name} at Babycon.` };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  const { items } = await getShopProducts({
    collection: slug,
    sort: one(sp.sort),
    page: one(sp.page) ? Number(one(sp.page)) : 1,
  });

  return (
    <>
      <section className="relative overflow-hidden bg-sand">
        <div className="container-x grid items-center gap-8 py-12 lg:grid-cols-2 lg:py-16">
          <div>
            {collection.eyebrow && <p className="eyebrow text-clay">{collection.eyebrow}</p>}
            <h1 className="display mt-3 text-[44px] text-ink sm:text-6xl">{collection.name}</h1>
            {collection.description && <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted-foreground">{collection.description}</p>}
            <p className="mt-5 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">{collection._count.products} pieces</p>
          </div>
          {collection.image && (
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl lg:aspect-[5/4]">
              <Image src={collection.image} alt={collection.name} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </div>
          )}
        </div>
      </section>
      <div className="container-x py-12 sm:py-16">
        <ProductGrid products={items} />
      </div>
    </>
  );
}
