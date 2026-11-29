"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Truck, X } from "lucide-react";
import { useCart } from "@/lib/store/cart";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";

const FREE_SHIPPING = 999;

export function CartDrawer() {
  const router = useRouter();
  const { open, setOpen, items, removeItem, updateQty, subtotal, count } = useCart();
  const remaining = Math.max(0, FREE_SHIPPING - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING) * 100));

  const handleCheckout = () => {
    setOpen(false);
    router.push("/checkout");
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-50 bg-ink/35 backdrop-blur-[2px] transition-opacity duration-300 ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={() => setOpen(false)}
        aria-hidden
      />
      <aside
        aria-label="Shopping cart"
        aria-hidden={!open}
        className={`fixed top-0 right-0 z-50 flex h-full w-full max-w-[430px] flex-col bg-cream shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <p className="eyebrow text-coral">Your bag</p>
            <h2 className="font-serif text-2xl text-ink">{count} {count === 1 ? "item" : "items"}</h2>
          </div>
          <button onClick={() => setOpen(false)} className="rounded-full p-2 text-muted-foreground hover:bg-sand hover:text-ink" aria-label="Close cart">
            <X className="size-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-line bg-white/60 px-5 py-3.5">
            <p className="flex items-center gap-2 text-xs text-ink/75">
              <Truck className="size-4 text-coral" />
              {remaining > 0 ? (
                <>Add <span className="font-semibold text-ink">{formatINR(remaining)}</span> more for free shipping</>
              ) : (
                <span className="font-semibold text-forest">You&apos;ve unlocked free shipping!</span>
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand">
              <div className="h-full rounded-full bg-coral transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="flex size-16 items-center justify-center rounded-full bg-peach">
                <ShoppingBag className="size-7 text-coral" />
              </span>
              <p className="mt-4 font-serif text-2xl text-ink">Your bag is empty</p>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">Soft essentials for the first tiny days are waiting in the shop.</p>
              <Link href="/shop" onClick={() => setOpen(false)} className="btn-primary mt-6 h-11 px-6 text-xs">
                Browse the shop
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3.5 rounded-2xl border border-line bg-white p-3">
                  <Link href={`/products/${item.slug}`} onClick={() => setOpen(false)} className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image src={item.image} alt={item.name} fill className="object-cover" sizes="96px" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${item.slug}`} onClick={() => setOpen(false)} className="line-clamp-2 font-serif text-[17px] leading-tight text-ink hover:text-coral">
                      {item.name}
                    </Link>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
                      {[item.size, item.color].filter(Boolean).join(" · ") || "One size"}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-full border border-line">
                        <button className="px-2.5 py-1.5 text-muted-foreground hover:text-ink" onClick={() => updateQty(item.key, item.quantity - 1)} aria-label="Decrease quantity"><Minus className="size-3.5" /></button>
                        <span className="min-w-7 text-center text-sm">{item.quantity}</span>
                        <button className="px-2.5 py-1.5 text-muted-foreground hover:text-ink" onClick={() => updateQty(item.key, item.quantity + 1)} aria-label="Increase quantity"><Plus className="size-3.5" /></button>
                      </div>
                      <span className="text-sm font-semibold text-ink">{formatINR(item.price * item.quantity)}</span>
                    </div>
                    <button className="mt-1.5 text-[11px] text-muted-foreground underline-offset-4 hover:text-coral hover:underline" onClick={() => removeItem(item.key)}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line bg-white/70 px-5 py-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-lg font-bold text-ink">{formatINR(subtotal)}</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">Shipping and taxes calculated at checkout. Test payments only.</p>
            <Button onClick={handleCheckout} className="mt-4 h-12 w-full rounded-full bg-coral text-sm font-semibold text-white hover:bg-coral-dark">
              Checkout securely
            </Button>
            <button onClick={() => setOpen(false)} className="mt-3 w-full text-center text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-ink">
              Continue shopping
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
