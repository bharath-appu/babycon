import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";
import { api, money } from "../lib/api";
import { useShop } from "../store/shop";

type OrderResult = {
  id: string;
  number: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  mock?: boolean;
};

const fields = [
  { name: "name", label: "Full name", placeholder: "Ananya Raman", required: true },
  { name: "email", label: "Email", placeholder: "you@example.com", type: "email", required: true },
  { name: "phone", label: "Phone", placeholder: "98765 43210", required: true },
  { name: "address1", label: "Address", placeholder: "House / street", required: true },
  { name: "address2", label: "Apartment, landmark", placeholder: "Optional" },
  { name: "city", label: "City", placeholder: "Tirunelveli", required: true },
  { name: "state", label: "State", placeholder: "Tamil Nadu", required: true },
  { name: "pincode", label: "PIN code", placeholder: "627601", required: true },
] as const;

type FieldName = (typeof fields)[number]["name"];

export function Checkout() {
  const { cart, subtotal, clear } = useShop();
  const navigate = useNavigate();
  const [form, setForm] = useState<Record<FieldName, string>>({
    name: "",
    email: "",
    phone: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [payment, setPayment] = useState<"COD" | "RAZORPAY">("COD");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState("");
  const placed = useRef(false);

  const shipping = subtotal >= 999 || subtotal === 0 ? 0 : 79;
  const total = subtotal + shipping;

  useEffect(() => {
    if (cart.length === 0 && !placed.current) navigate("/cart", { replace: true });
  }, [cart.length, navigate]);

  const set = (name: FieldName, value: string) => setForm((current) => ({ ...current, [name]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (payment === "RAZORPAY") {
        setStep("Creating secure payment…");
        const intent = await api<{ id: string; mock: boolean }>("/api/checkout/razorpay", {
          method: "POST",
          body: JSON.stringify({ amount: total }),
        });
        if (!intent.mock) {
          setStep("Opening Razorpay…");
        } else {
          setStep("Demo payment approved…");
        }
      }
      setStep("Placing your order…");
      const order = await api<OrderResult>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          customer: form,
          paymentMethod: payment,
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.qty,
            size: item.size,
            color: item.color,
          })),
        }),
      });
      placed.current = true;
      clear();
      navigate("/checkout/success", { state: { order, email: form.email } });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
      setStep("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container-x py-8">
      <Link to="/cart" className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-plum hover:text-berry">
        <ArrowLeft className="size-3.5" /> Back to bag
      </Link>
      <h1 className="mt-3 text-[32px] text-plum sm:text-[42px]">Checkout</h1>

      <form onSubmit={submit} className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-lg text-plum">Delivery details</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {fields.map((field) => (
                <label key={field.name} className={field.name === "address1" ? "sm:col-span-2" : ""}>
                  <span className="text-[11px] font-semibold text-navy/70">
                    {field.label}
                    {"required" in field && field.required ? " *" : ""}
                  </span>
                  <input
                    required={"required" in field && field.required}
                    type={"type" in field ? field.type : "text"}
                    value={form[field.name]}
                    onChange={(event) => set(field.name, event.target.value)}
                    placeholder={field.placeholder}
                    className="field mt-1"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-lg text-plum">Payment</h2>
            <div className="mt-3 grid gap-2">
              {[
                { id: "COD", title: "Cash on delivery", note: "Pay when your parcel arrives" },
                { id: "RAZORPAY", title: "Pay online (Razorpay)", note: "UPI, cards, net banking — demo mode" },
              ].map((option) => (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                    payment === option.id ? "border-berry bg-blush/50" : "border-line"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={option.id}
                    checked={payment === option.id}
                    onChange={() => setPayment(option.id as "COD" | "RAZORPAY")}
                    className="mt-1 accent-berry"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-navy">{option.title}</span>
                    <span className="block text-[11px] text-mauve">{option.note}</span>
                  </span>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-white p-5 lg:sticky lg:top-28">
          <h2 className="text-lg text-plum">Your order</h2>
          <ul className="mt-3 max-h-64 space-y-2.5 overflow-y-auto">
            {cart.map((item) => (
              <li key={item.key} className="flex items-center gap-2.5">
                <span className="size-11 shrink-0 overflow-hidden rounded-lg bg-blush">
                  <img src={item.image} alt="" className="size-full object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12px] font-semibold text-navy">{item.name}</span>
                  <span className="block text-[10px] text-mauve">Qty {item.qty}</span>
                </span>
                <span className="text-[12px] font-semibold text-plum">{money.format(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-2 border-t border-line pt-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-mauve">Subtotal</dt>
              <dd className="font-semibold">{money.format(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-mauve">Shipping</dt>
              <dd className="font-semibold">{shipping === 0 ? "Free" : money.format(shipping)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2">
              <dt className="font-bold text-plum">Total</dt>
              <dd className="font-bold text-plum">{money.format(total)}</dd>
            </div>
          </dl>
          {error && <p className="mt-3 rounded-lg bg-berry/10 px-3 py-2 text-[11px] text-berry">{error}</p>}
          <button type="submit" disabled={busy} className="btn btn-primary mt-4 w-full disabled:opacity-60">
            <Lock className="size-3.5" /> {busy ? step || "Please wait…" : `Place order · ${money.format(total)}`}
          </button>
          <p className="mt-3 text-center text-[10px] text-mauve">
            By placing an order you agree to our shipping & returns policy.
          </p>
        </aside>
      </form>
    </div>
  );
}
