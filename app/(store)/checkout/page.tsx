"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, ShieldCheck, Truck } from "lucide-react";
import { useCart } from "@/lib/store/cart";
import { formatINR } from "@/lib/format";

const FREE_SHIPPING = 999;

type RazorpayPaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayFailureResponse = {
  error?: {
    description?: string;
    reason?: string;
  };
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (response: RazorpayPaymentResponse) => void;
  modal: { ondismiss: () => void };
};

type RazorpayInstance = {
  open: () => void;
  on: (event: "payment.failed", handler: (response: RazorpayFailureResponse) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

type CheckoutResponse = {
  orderId: string;
  orderNumber: string;
  total: number;
  razorpayOrderId?: string;
  razorpayKey?: string;
  testMode: boolean;
};

type PaymentSession = {
  orderId: string;
  orderNumber: string;
  total: number;
  razorpayOrderId: string;
  razorpayKey: string;
};

const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";
let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  if (razorpayScriptPromise) return razorpayScriptPromise;

  razorpayScriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${RAZORPAY_SCRIPT}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT;
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  }).then((loaded) => {
    if (!loaded) razorpayScriptPromise = null;
    return loaded;
  });

  return razorpayScriptPromise;
}

function parseCheckoutResponse(value: unknown): CheckoutResponse | null {
  if (typeof value !== "object" || value === null) return null;
  const record = value as Record<string, unknown>;
  if (
    typeof record.orderId !== "string" ||
    typeof record.orderNumber !== "string" ||
    typeof record.total !== "number" ||
    !Number.isFinite(record.total)
  ) {
    return null;
  }

  return {
    orderId: record.orderId,
    orderNumber: record.orderNumber,
    total: record.total,
    razorpayOrderId: typeof record.razorpayOrderId === "string" ? record.razorpayOrderId : undefined,
    razorpayKey: typeof record.razorpayKey === "string" ? record.razorpayKey : undefined,
    testMode: record.testMode === true,
  };
}

function errorMessage(value: unknown, fallback: string): string {
  if (typeof value === "object" && value !== null) {
    const record = value as Record<string, unknown>;
    if (typeof record.error === "string" && record.error) return record.error;
  }
  return fallback;
}

export default function CheckoutPage() {
  const { items, subtotal, clear } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pendingPayment, setPendingPayment] = useState<PaymentSession | null>(null);
  const handledRef = useRef(false);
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

  async function verifyPayment(session: PaymentSession, response: RazorpayPaymentResponse) {
    handledRef.current = true;
    setPaying(true);
    setError("");

    try {
      const res = await fetch("/api/razorpay/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
          orderId: session.orderId,
        }),
      });
      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) throw new Error(errorMessage(data, "We couldn't verify your payment."));

      clear();
      router.push(`/checkout/success?order=${encodeURIComponent(session.orderNumber)}&total=${session.total}`);
    } catch (err) {
      setPaying(false);
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't verify your payment. Please contact support with your order number.",
      );
    }
  }

  async function openRazorpay(session: PaymentSession) {
    setError("");
    setNotice("");
    setPaying(true);
    handledRef.current = false;

    const loaded = await loadRazorpayScript();
    const Razorpay = window.Razorpay;
    if (!loaded || !Razorpay) {
      setPaying(false);
      setError("Could not load Razorpay Checkout. Please check your connection and try again.");
      return;
    }

    const rzp = new Razorpay({
      key: session.razorpayKey,
      amount: Math.round(session.total * 100),
      currency: "INR",
      name: "Babycon",
      description: `Order ${session.orderNumber}`,
      order_id: session.razorpayOrderId,
      prefill: { name: form.fullName, email: form.email, contact: form.phone },
      theme: { color: "#22352a" },
      handler: (response) => {
        void verifyPayment(session, response);
      },
      modal: {
        ondismiss: () => {
          if (handledRef.current) return;
          setPaying(false);
          setNotice(
            `Payment not completed. Order ${session.orderNumber} is still pending — use “Retry payment” to try again.`,
          );
        },
      },
    });

    rzp.on("payment.failed", (response) => {
      handledRef.current = true;
      setPaying(false);
      setError(
        response.error?.description ??
          "The payment failed. Your order is still pending — you can retry payment.",
      );
    });

    rzp.open();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();

    if (pendingPayment) {
      await openRazorpay(pendingPayment);
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");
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
      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) throw new Error(errorMessage(data, "Checkout failed"));

      const checkout = parseCheckoutResponse(data);
      if (!checkout) throw new Error("Unexpected response from checkout. Please try again.");

      // No Razorpay keys configured: preserve the original test-mode flow.
      if (checkout.testMode || !checkout.razorpayOrderId) {
        clear();
        router.push(`/checkout/success?order=${encodeURIComponent(checkout.orderNumber)}&total=${checkout.total}`);
        return;
      }

      if (!checkout.razorpayKey) {
        setError("Payment is not configured correctly. Please contact support.");
        return;
      }

      const session: PaymentSession = {
        orderId: checkout.orderId,
        orderNumber: checkout.orderNumber,
        total: checkout.total,
        razorpayOrderId: checkout.razorpayOrderId,
        razorpayKey: checkout.razorpayKey,
      };
      setPendingPayment(session);
      await openRazorpay(session);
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
          <p className="mt-2 text-sm text-muted-foreground">
            Secure checkout. Payments are processed by Razorpay.
          </p>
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
          {notice && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              {notice}
            </div>
          )}
          {pendingPayment && (
            <div className="rounded-2xl border border-line bg-white px-4 py-3 text-sm text-muted-foreground">
              Order <span className="font-medium text-ink">{pendingPayment.orderNumber}</span> is awaiting payment of{" "}
              <span className="font-medium text-ink">{formatINR(pendingPayment.total)}</span>.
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
                <p className="text-sm font-semibold text-ink">Secure payment via Razorpay</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                  Test mode — no real money is captured. Use Razorpay test credentials at checkout.
                </p>
              </div>
            </div>
          </section>

          <button
            type="submit"
            disabled={loading || paying}
            className="btn-primary w-full"
          >
            {paying ? (
              "Waiting for payment…"
            ) : loading ? (
              "Starting checkout…"
            ) : pendingPayment ? (
              <>Retry payment · {formatINR(total)}</>
            ) : (
              <>
                <LockKeyhole className="size-4" /> Place order &amp; pay · {formatINR(total)}
              </>
            )}
          </button>

          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-muted-foreground">
            <ShieldCheck className="size-3.5 text-forest" />
            Payments are processed by Razorpay. Test mode — no real money is collected.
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
