"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/lib/store/cart";
import { formatINR } from "@/lib/format";

const FREE_SHIPPING = 999;

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    email: "",
    phone: "",
    fullName: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    pincode: "",
  });

  const shipping = subtotal >= FREE_SHIPPING ? 0 : 79;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + shipping + tax;

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            size: i.size,
            color: i.color,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      clear();
      router.push(
        `/checkout/success?order=${encodeURIComponent(data.orderNumber)}&total=${data.total}`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="container-x py-20 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-peach">
          <Truck className="size-7 text-coral" />
        </span>
        <p className="eyebrow mt-5 text-coral">Checkout</p>
        <h1 className="display mt-3 text-4xl text-ink">Your bag is empty</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Add a few soft things before checking out.
        </p>
        <Link href="/shop" className="btn-primary mt-7">
          Shop now <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="container-x py-8 sm:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-coral">Secure checkout</p>
          <h1 className="display mt-2 text-[36px] text-ink sm:text-[46px]">Almost there</h1>
        </div>
        <Link
          href="/shop"
          className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-coral"
        >
          ← Continue shopping
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-12">
        <form onSubmit={submit} className="space-y-6">
          {error && (
            <div className="rounded-2xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <section className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full bg-peach text-xs font-bold text-coral">
                1
              </span>
              <h2 className="font-serif text-xl text-ink">Contact</h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Full name" value={form.fullName} onChange={set("fullName")} required />
              <Field
                label="Email"
                type="email"
                value={form.email}
                onChange={set("email")}
                required
              />
              <Field
                label="Phone"
                value={form.phone}
                onChange={set("phone")}
                required
                className="sm:col-span-2"
              />
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full bg-peach text-xs font-bold text-coral">
                2
              </span>
              <h2 className="font-serif text-xl text-ink">Shipping address</h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field
                label="Address line 1"
                value={form.line1}
                onChange={set("line1")}
                required
                className="sm:col-span-2"
              />
              <Field
                label="Address line 2 (optional)"
                value={form.line2}
                onChange={set("line2")}
                className="sm:col-span-2"
              />
              <Field label="City" value={form.city} onChange={set("city")} required />
              <Field label="State" value={form.state} onChange={set("state")} required />
              <Field label="Pincode" value={form.pincode} onChange={set("pincode")} required />
            </div>
          </section>

          <section className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full bg-peach text-xs font-bold text-coral">
                3
              </span>
              <h2 className="font-serif text-xl text-ink">Payment</h2>
            </div>
            <div className="mt-4 flex items-start gap-3 rounded-2xl border border-line bg-cream/60 p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mint">
                <ShieldCheck className="size-4 text-forest" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">Test mode · no real payment</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                  This demo places a test order without charging a card. Razorpay integration is the
                  next production step.
                </p>
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? (
              "Placing test order…"
            ) : (
              <>
                <LockKeyhole className="size-4" /> Place test order · {formatINR(total)}
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-forest" />
            Your details stay on this device. No real payment is collected.
          </p>
        </form>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-serif text-xl text-ink">Order summary</h2>
            <ul className="mt-4 divide-y divide-line">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                    <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-cream">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[13px] font-medium leading-snug text-ink">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                      {[item.size, item.color].filter(Boolean).join(" · ") || "One size"}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-ink">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-ink">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping</span>
                <span className="font-medium text-forest">
                  {shipping === 0 ? "Free" : formatINR(shipping)}
                </span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Estimated tax</span>
                <span className="font-medium text-ink">{formatINR(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink">
                <span>Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            {shipping > 0 && (
              <p className="mt-3 rounded-xl bg-peach/70 px-3 py-2 text-[11px] text-ink/70">
                Add {formatINR(FREE_SHIPPING - subtotal)} more to unlock free shipping.
              </p>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            {[
              { icon: Truck, label: "Free over ₹999" },
              { icon: ShieldCheck, label: "Secure checkout" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-2xl border border-line bg-white/70 px-3 py-2.5 text-[11px] font-medium text-ink/70"
              >
                <Icon className="size-4 text-coral" /> {label}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-ink/55">
        {label}
      </span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={onChange}
        className="h-11 w-full rounded-xl border border-line bg-cream/40 px-3.5 text-sm text-ink outline-none transition placeholder:text-muted-foreground focus:border-coral/50 focus:bg-white focus:ring-4 focus:ring-coral/10"
      />
    </label>
  );
}
