"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/store/cart";
import { formatINR } from "@/lib/format";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", phone: "", fullName: "", line1: "", line2: "", city: "", state: "", pincode: "" });
  const shipping = subtotal >= 999 ? 0 : 79;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + shipping + tax;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity, size: i.size, color: i.color })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      clear();
      router.push(`/checkout/success?order=${encodeURIComponent(data.orderNumber)}&total=${data.total}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-x py-20 text-center">
        <p className="eyebrow text-clay">Checkout</p>
        <h1 className="display mt-3 text-4xl text-ink">Your bag is empty</h1>
        <Link href="/shop" className="mt-6 inline-flex h-11 items-center rounded-md bg-forest px-6 text-[10px] uppercase tracking-[0.18em] text-cream">Shop now</Link>
      </div>
    );
  }

  return (
    <div className="container-x grid gap-10 py-10 lg:grid-cols-[1fr_420px] lg:py-14">
      <form onSubmit={submit} className="space-y-5">
        <div>
          <p className="eyebrow text-clay">Checkout</p>
          <h1 className="display mt-3 text-[42px] text-ink">Your details</h1>
          <p className="mt-2 text-sm text-muted-foreground">Test mode only. No real payment is collected.</p>
        </div>
        {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        <div className="grid gap-4 sm:grid-cols-2">
          <input required placeholder="Full name" value={form.fullName} onChange={set("fullName")} className="h-11 rounded-md border border-line bg-white px-4 text-sm" />
          <input required type="email" placeholder="Email" value={form.email} onChange={set("email")} className="h-11 rounded-md border border-line bg-white px-4 text-sm" />
          <input required placeholder="Phone" value={form.phone} onChange={set("phone")} className="h-11 rounded-md border border-line bg-white px-4 text-sm sm:col-span-2" />
          <input required placeholder="Address line 1" value={form.line1} onChange={set("line1")} className="h-11 rounded-md border border-line bg-white px-4 text-sm sm:col-span-2" />
          <input placeholder="Address line 2 (optional)" value={form.line2} onChange={set("line2")} className="h-11 rounded-md border border-line bg-white px-4 text-sm sm:col-span-2" />
          <input required placeholder="City" value={form.city} onChange={set("city")} className="h-11 rounded-md border border-line bg-white px-4 text-sm" />
          <input required placeholder="State" value={form.state} onChange={set("state")} className="h-11 rounded-md border border-line bg-white px-4 text-sm" />
          <input required placeholder="Pincode" value={form.pincode} onChange={set("pincode")} className="h-11 rounded-md border border-line bg-white px-4 text-sm" />
        </div>
        <Button disabled={loading} className="h-11 w-full rounded-md bg-forest text-[10px] uppercase tracking-[0.18em] text-cream hover:bg-forest/90 sm:w-auto sm:px-8">
          {loading ? "Placing test order…" : "Place test order"}
        </Button>
      </form>

      <aside className="rounded-xl border border-line bg-white/60 p-6">
        <h2 className="font-serif text-2xl font-light text-ink">Order summary</h2>
        <ul className="mt-5 space-y-3 text-sm">
          {items.map((i) => (
            <li key={i.key} className="flex justify-between gap-4"><span className="text-muted-foreground">{i.name} × {i.quantity}</span><span>{formatINR(i.price * i.quantity)}</span></li>
          ))}
        </ul>
        <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatINR(subtotal)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{shipping === 0 ? "Free" : formatINR(shipping)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Estimated tax</span><span>{formatINR(tax)}</span></div>
          <div className="flex justify-between border-t border-line pt-3 font-medium text-ink"><span>Total</span><span>{formatINR(total)}</span></div>
        </div>
      </aside>
    </div>
  );
}
