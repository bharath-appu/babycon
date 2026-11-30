import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api } from "../lib/api";
import type { Collection as CollectionType, ProductList } from "../types";
import { ProductCard } from "../components/ProductCard";
import { VideoBackdrop } from "../components/VideoBackdrop";
import { useCatalogVersion } from "../lib/catalog-store";

export function Collection() {
  const { slug = "" } = useParams();
  const [collection, setCollection] = useState<CollectionType | null>(null);
  const [data, setData] = useState<ProductList | null>(null);
  const [missing, setMissing] = useState(false);
  const catalogVersion = useCatalogVersion();

  useEffect(() => {
    setMissing(false);
    setCollection(null);
    setData(null);
    api<CollectionType>(`/api/collections/${slug}`)
      .then(setCollection)
      .catch(() => setMissing(true));
    api<ProductList>(`/api/products?collection=${slug}&limit=48`)
      .then(setData)
      .catch(() => undefined);
  }, [slug, catalogVersion]);

  if (missing) {
    return (
      <div className="container-x py-20 text-center">
        <p className="font-display text-3xl text-plum">This collection has moved</p>
        <Link to="/shop" className="btn btn-primary mt-5">
          Shop all
        </Link>
      </div>
    );
  }

  return (
    <>
      <section className="relative isolate overflow-hidden bg-plum text-white">
        <VideoBackdrop opacity={0.22} />
        {collection?.image ? (
          <img
            src={collection.image}
            alt={collection.name}
            className="absolute inset-0 size-full object-cover opacity-45"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-r from-plum/90 via-plum/60 to-plum/20" />
        <div className="container-x relative py-14 sm:py-20">
          <p className="eyebrow text-rose">{collection?.eyebrow ?? "Collection"}</p>
          <h1 className="mt-2 max-w-2xl text-[38px] leading-tight text-white sm:text-[54px]">
            {collection?.name ?? "Loading…"}
          </h1>
          <p className="mt-3 max-w-lg text-sm text-white/75 sm:text-base">{collection?.description}</p>
          <Link to="/shop" className="btn mt-6 bg-white text-plum hover:bg-rose">
            Shop everything <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <div className="container-x py-9">
        <div className="flex items-end justify-between">
          <p className="text-xs text-mauve">
            {data?.total ?? 0} pieces in this edit
          </p>
          <Link to={`/shop?collection=${slug}`} className="text-[11px] font-bold uppercase tracking-[0.14em] text-plum hover:text-berry">
            Open in shop
          </Link>
        </div>
        {data && data.items.length > 0 ? (
          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
            {data.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="animate-pulse">
                <div className="aspect-[4/5] rounded-2xl bg-blush" />
                <div className="mt-2 h-3 w-2/3 rounded bg-blush" />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
