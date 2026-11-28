import type { ProductCardData } from "@/lib/catalog";
import { ProductCard } from "./product-card";

export function ProductGrid({ products }: { products: ProductCardData[] }) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-sand/40 px-6 py-16 text-center">
        <p className="font-serif text-3xl font-light text-ink">Nothing here yet</p>
        <p className="mt-2 text-sm text-muted-foreground">Try adjusting your filters or browse another collection.</p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4 xl:gap-x-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
