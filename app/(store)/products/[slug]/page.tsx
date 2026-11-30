import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Quote, Star } from "lucide-react";
import { getProductBySlug, getShopProducts } from "@/lib/catalog";
import { formatDate } from "@/lib/format";
import { ProductDetail, type ProductDetailData } from "@/components/product/product-detail";
import { ProductGrid } from "@/components/product/product-grid";
import { JsonLd } from "@/components/seo/json-ld";

const base = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const instant = false;
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};
  const image = product.images[0]?.url;
  const title = product.seoTitle ?? product.name;
  const description = product.seoDesc ?? product.shortDescription ?? undefined;
  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title,
      description,
      url: `/products/${product.slug}`,
      images: image ? [{ url: image, alt: product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = (await getShopProducts({ category: product.category.slug }))
    .items.filter((p) => p.id !== product.id)
    .slice(0, 4);

  const detail: ProductDetailData = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    shortDescription: product.shortDescription,
    price: Number(product.price),
    compareAtPrice:
      product.compareAtPrice == null ? null : Number(product.compareAtPrice),
    stock: product.stock,
    sizes: product.sizes,
    colors: product.colors,
    fabric: product.fabric,
    care: product.care,
    badges: product.badges,
    rating: Number(product.rating),
    reviewCount: product.reviewCount,
    category: { name: product.category.name, slug: product.category.slug },
    images: product.images.map((image) => ({
      url: image.url,
      altText: image.altText,
    })),
  };

  const productUrl = `${base}/products/${product.slug}`;
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription ?? undefined,
    image: product.images.map((img) => (img.url.startsWith("http") ? img.url : `${base}${img.url}`)),
    sku: product.sku,
    brand: { "@type": "Brand", name: "Babycon" },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "INR",
      price: Number(product.price),
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
    ...(product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: Number(product.rating),
            reviewCount: product.reviewCount,
          },
        }
      : {}),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: base },
      { "@type": "ListItem", position: 2, name: "Shop", item: `${base}/shop` },
      {
        "@type": "ListItem",
        position: 3,
        name: product.category.name,
        item: `${base}/shop?category=${product.category.slug}`,
      },
      { "@type": "ListItem", position: 4, name: product.name, item: productUrl },
    ],
  };

  return (
    <>
      <JsonLd data={[productJsonLd, breadcrumbJsonLd]} />
      <div className="border-b border-line/70 bg-white/50">
        <nav
          aria-label="Breadcrumb"
          className="container-x flex flex-wrap items-center gap-1.5 py-3 text-[11px] uppercase tracking-[0.14em] text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-ink">Home</Link>
          <ChevronRight className="size-3" />
          <Link href="/shop" className="transition-colors hover:text-ink">Shop</Link>
          <ChevronRight className="size-3" />
          <Link
            href={`/shop?category=${product.category.slug}`}
            className="transition-colors hover:text-ink"
          >
            {product.category.name}
          </Link>
          <ChevronRight className="size-3" />
          <span className="max-w-[180px] truncate text-ink sm:max-w-none">{product.name}</span>
        </nav>
      </div>

      <ProductDetail product={detail} />

      {product.reviews.length > 0 && (
        <section className="border-t border-line bg-white/50">
          <div className="container-x py-14 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-coral">Kind words</p>
                <h2 className="display mt-2 text-[34px] text-ink sm:text-[44px]">
                  What parents say
                </h2>
              </div>
              {detail.rating > 0 && (
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm ring-1 ring-line">
                  <Star className="size-4 fill-butter text-butter" />
                  <span className="font-semibold text-ink">{detail.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground">· {detail.reviewCount} reviews</span>
                </div>
              )}
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {product.reviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col rounded-2xl border border-line bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={
                            star <= review.rating
                              ? "size-4 fill-butter text-butter"
                              : "size-4 fill-line text-line"
                          }
                        />
                      ))}
                    </div>
                    <Quote className="size-5 text-peach" />
                  </div>
                  {review.title && (
                    <h3 className="mt-3 font-serif text-lg text-ink">{review.title}</h3>
                  )}
                  {review.comment && (
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {review.comment}
                    </p>
                  )}
                  <footer className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-2 font-semibold uppercase tracking-[0.1em] text-ink/70">
                      <span className="flex size-7 items-center justify-center rounded-full bg-peach text-[10px] font-bold text-coral">
                        {review.authorName.charAt(0)}
                      </span>
                      {review.authorName}
                    </span>
                    <span>{formatDate(review.createdAt)}</span>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="container-x pb-16 pt-14 sm:pb-20 sm:pt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-coral">You may also like</p>
              <h2 className="display mt-2 text-[34px] text-ink sm:text-[44px]">
                More from this chapter
              </h2>
            </div>
            <Link
              href={`/shop?category=${product.category.slug}`}
              className="text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:text-coral"
            >
              View all
            </Link>
          </div>
          <div className="mt-8">
            <ProductGrid products={related} />
          </div>
        </section>
      )}
    </>
  );
}
