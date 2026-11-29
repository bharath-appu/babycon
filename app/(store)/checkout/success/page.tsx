import Link from "next/link";
import { ArrowRight, CircleCheck, Mail, Package, Truck } from "lucide-react";
import { formatINR } from "@/lib/format";

export const instant = false;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const sp = await searchParams;
  const order = one(sp.order) ?? "BC-PENDING";
  const total = Number(one(sp.total) ?? 0);

  return (
    <div className="container-x py-16 sm:py-24">
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-mint ring-8 ring-mint/40">
          <CircleCheck className="size-10 text-forest" />
        </span>
        <p className="eyebrow mt-6 text-coral">Test order placed</p>
        <h1 className="display mt-3 text-[42px] text-ink sm:text-[56px]">Thank you!</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Your order{" "}
          <span className="font-semibold text-ink">{order}</span>
          {total ? <> · {formatINR(total)}</> : null} is in. A confirmation is on its way.
        </p>

        <div className="mt-8 rounded-3xl border border-line bg-white p-6 text-left shadow-sm">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: Mail, title: "Confirmation", text: "Sent to your inbox" },
              { icon: Package, title: "Packed", text: "Within 1–2 days" },
              { icon: Truck, title: "Delivery", text: "3–7 business days" },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="text-center sm:text-left">
                <span className="mx-auto flex size-9 items-center justify-center rounded-full bg-peach sm:mx-0">
                  <Icon className="size-4 text-coral" />
                </span>
                <p className="mt-2 text-[12px] font-semibold text-ink">{title}</p>
                <p className="text-[11px] text-muted-foreground">{text}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 rounded-xl bg-cream/70 px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
            This was a test-mode checkout — no real payment was collected. Razorpay live/test key
            integration is the next production step.
          </p>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/shop" className="btn-primary">
            Continue shopping <ArrowRight className="size-4" />
          </Link>
          <Link href="/" className="btn-soft">
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}
