import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Star } from "lucide-react";
import { getProductBySlug, getShopProducts } from "@/lib/catalog";
import { formatINR } from "@/lib/format";
import { AddToCart } from "@/components/product/add-to-cart";
import { ProductGrid } from "@/components/product/product-grid";
import dynamic from "next/dynamic";

const ProductViewer3D = dynamic(() => import("@/components/product/product-viewer-3d").then((m) => m.ProductViewer3D), {
  loading: () => <div className="rounded-xl border border-line bg-[#f3eee6] px-4 py-6 text-sm text-muted-foreground">Loading 3D preview…</div>,
});

export const instant = false;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const image = product.images[0]?.url;
  return {
    title: product.seoTitle ?? product.name,
    description: product.seoDesc ?? product.shortDescription ?? undefined,
    openGraph: image ? { images: [{ url: image }] } : undefined,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = (await getShopProducts({ category: product.category.slug })).items.filter((p) => p.id !== product.id).slice(0, 4);
  const onSale = product.compareAtPrice && Number(product.compareAtPrice) > Number(product.price);

  return (
    <div className="container-x py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        <Link href="/shop" className="hover:text-ink">Shop</Link><ChevronRight className="size-3" />
        <Link href={`/shop?category=${product.category.slug}`} className="hover:text-ink">{product.category.name}</Link><ChevronRight className="size-3" />
        <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="grid grid-cols-2 gap-3">
          {product.images.map((img, i) => (
            <div key={img.id} className={`relative overflow-hidden rounded-lg bg-sand ${i === 0 ? "col-span-2 aspect-[4/5]" : "aspect-square"}`}>
              <Image src={img.url} alt={img.altText} fill priority={i === 0} sizes={i === 0 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} className="object-cover" />
            </div>
          ))}
        </div>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-clay">{product.category.name}</p>
          <h1 className="display mt-3 text-[42px] text-ink sm:text-5xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-xl text-ink">{formatINR(product.price)}</span>
            {onSale && <span className="text-muted-foreground line-through">{formatINR(product.compareAtPrice!)}</span>}
            {Number(product.rating) > 0 && (
              <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="size-4 fill-clay text-clay" /> {Number(product.rating).toFixed(1)} ({product.reviewCount})
              </span>
            )}
          </div>

          {product.shortDescription && <p className="mt-5 max-w-xl text-[15px] leading-[1.8] text-muted-foreground">{product.shortDescription}</p>}

          <div className="mt-8">
            <AddToCart
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: Number(product.price),
                image: product.images[0]?.url ?? "/images/banners/hero-1.jpg",
                stock: product.stock,
                sizes: product.sizes,
                colors: product.colors,
              }}
            />
          </div>

          <div className="mt-8">
            <ProductViewer3D name={product.name} />
          </div>

          <div className="mt-8 divide-y divide-line border-y border-line">
            <details className="group py-4" open>
              <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-ink">Details <span className="text-clay group-open:rotate-45 transition-transform">+</span></summary>
              <div className="prose prose-sm mt-3 max-w-none text-muted-foreground [&_h3]:font-serif [&_h3]:text-lg [&_h3]:font-light [&_h3]:text-ink [&_li]:my-0.5 [&_ul]:my-2" dangerouslySetInnerHTML={{ __html: product.description }} />
            </details>
            {(product.fabric || product.care) && (
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-ink">Fabric & care <span className="text-clay group-open:rotate-45 transition-transform">+</span></summary>
                <div className="mt-3 space-y-2 text-sm leading-relaxed text-muted-foreground">
                  {product.fabric && <p><span className="text-ink">Fabric:</span> {product.fabric}</p>}
                  {product.care && <p><span className="text-ink">Care:</span> {product.care}</p>}
                </div>
              </details>
            )}
            <details className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-ink">Shipping <span className="text-clay group-open:rotate-45 transition-transform">+</span></summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Free shipping on orders over ₹999. Standard delivery in 3–7 business days. Test checkout only — no real payments.</p>
            </details>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-line pt-16">
          <p className="eyebrow text-clay">You may also like</p>
          <h2 className="display mt-3 text-[36px] text-ink sm:text-5xl">More from this chapter</h2>
          <div className="mt-10"><ProductGrid products={related} /></div>
        </section>
      )}
    </div>
  );
}
