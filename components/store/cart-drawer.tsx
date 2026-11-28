"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/lib/store/cart";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";

export function CartDrawer() {
  const router = useRouter();
  const { open, setOpen, items, removeItem, updateQty, subtotal, count } = useCart();

  const handleCheckout = () => {
    setOpen(false);
    router.push("/checkout");
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-ink/30 transition-opacity ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setOpen(false)}
        aria-hidden
      />
      <aside
        aria-label="Shopping cart"
        aria-hidden={!open}
        className={`fixed top-0 right-0 z-50 flex h-full w-full max-w-[420px] flex-col bg-cream shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="eyebrow text-clay">Your bag</p>
            <h2 className="font-serif text-2xl font-light text-ink">{count} {count === 1 ? "item" : "items"}</h2>
          </div>
          <button onClick={() => setOpen(false)} className="rounded-full p-2 text-muted-foreground hover:bg-sand" aria-label="Close cart">
            <X className="size-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="size-10 text-clay/50" />
              <p className="mt-4 font-serif text-2xl font-light text-ink">Your bag is empty</p>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">Soft essentials for the first tiny days are waiting in the shop.</p>
              <Link href="/shop" onClick={() => setOpen(false)} className="mt-6 inline-flex h-11 items-center rounded-md bg-forest px-6 text-[10px] uppercase tracking-[0.18em] text-cream">
                Browse the shop
              </Link>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 border-b border-line pb-5 last:border-0">
                  <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-md bg-sand">
                    <Image src={item.image} alt={item.name} fill className="object-cover" sizes="96px" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${item.slug}`} onClick={() => setOpen(false)} className="block font-serif text-lg leading-tight text-ink hover:text-clay">
                      {item.name}
                    </Link>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                      {[item.size, item.color].filter(Boolean).join(" · ") || "One size"}
                    </p>
                    <p className="mt-2 text-sm text-ink">{formatINR(item.price)}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-md border border-line">
                        <button className="px-2.5 py-1.5 text-muted-foreground hover:text-ink" onClick={() => updateQty(item.key, item.quantity - 1)} aria-label="Decrease quantity"><Minus className="size-3.5" /></button>
                        <span className="min-w-8 text-center text-sm">{item.quantity}</span>
                        <button className="px-2.5 py-1.5 text-muted-foreground hover:text-ink" onClick={() => updateQty(item.key, item.quantity + 1)} aria-label="Increase quantity"><Plus className="size-3.5" /></button>
                      </div>
                      <button className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground underline-offset-4 hover:text-ink hover:underline" onClick={() => removeItem(item.key)}>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line px-5 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium text-ink">{formatINR(subtotal)}</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">Shipping and taxes calculated at checkout. Real payments are disabled in this demo.</p>
            <Button onClick={handleCheckout} className="mt-4 h-11 w-full rounded-md bg-forest text-[10px] uppercase tracking-[0.18em] text-cream hover:bg-forest/90">
              Checkout
            </Button>
            <Link href="/shop" onClick={() => setOpen(false)} className="mt-3 block text-center text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-ink">
              Continue shopping
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
