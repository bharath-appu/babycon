import type { ProductCardData } from "@/lib/catalog";
import { ProductCard } from "./product-card";

export function ProductGrid({ products }: { products: ProductCardData[] }) {
  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-line bg-white/60 px-6 py-20 text-center">
        <p className="font-serif text-3xl text-ink">Nothing here yet</p>
        <p className="mt-2 text-sm text-muted-foreground">Try adjusting your filters or browse another collection.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-5 md:grid-cols-3 xl:grid-cols-4 xl:gap-x-6 xl:gap-y-12">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
