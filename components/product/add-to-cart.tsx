"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/store/cart";
import { cn } from "cn";

type Props = {
  product: {
    id: string;
    slug: string;
    name: string;
    price: number;
    image: string;
    stock: number;
    sizes: string[];
    colors: string[];
  };
};

export function AddToCart({ product }: Props) {
  const { addItem } = useCart();
  const [size, setSize] = useState(product.sizes[0] ?? "");
  const [color, setColor] = useState(product.colors[0] ?? "");
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");

  const onAdd = () => {
    if (product.sizes.length > 0 && !size) return setError("Please select a size.");
    if (product.colors.length > 0 && !color) return setError("Please select a colour.");
    setError("");
    addItem({ productId: product.id, slug: product.slug, name: product.name, price: product.price, image: product.image, stock: product.stock, size, color }, qty);
  };

  return (
    <div className="space-y-5">
      {product.sizes.length > 0 && (
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink/60">Size</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <button key={s} onClick={() => setSize(s)} className={cn("rounded-md border px-3 py-2 text-[11px] uppercase tracking-[0.1em]", size === s ? "border-forest bg-forest text-cream" : "border-line text-muted-foreground hover:border-ink/30 hover:text-ink")}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      {product.colors.length > 0 && (
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink/60">Colour</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {product.colors.map((c) => (
              <button key={c} onClick={() => setColor(c)} className={cn("rounded-md border px-3 py-2 text-[11px] uppercase tracking-[0.1em]", color === c ? "border-forest bg-forest text-cream" : "border-line text-muted-foreground hover:border-ink/30 hover:text-ink")}>
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex h-11 items-center rounded-md border border-line">
          <button className="px-4 text-muted-foreground hover:text-ink" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity"><Minus className="size-4" /></button>
          <span className="min-w-10 text-center text-sm">{qty}</span>
          <button className="px-4 text-muted-foreground hover:text-ink" onClick={() => setQty((q) => Math.min(product.stock, q + 1))} aria-label="Increase quantity"><Plus className="size-4" /></button>
        </div>
        <Button onClick={onAdd} disabled={product.stock < 1} className="h-11 flex-1 rounded-md bg-forest text-[10px] uppercase tracking-[0.18em] text-cream hover:bg-forest/90 disabled:opacity-50">
          {product.stock < 1 ? "Out of stock" : "Add to bag"}
        </Button>
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <p className="text-[11px] text-muted-foreground">{product.stock > 0 ? `${product.stock} in stock · ships in small batches` : "This piece is currently unavailable."}</p>
    </div>
  );
}
