import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatINR } from "@/lib/format";

export const instant = false;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const sp = await searchParams;
  const order = one(sp.order) ?? "BC-PENDING";
  const total = Number(one(sp.total) ?? 0);

  return (
    <div className="container-x py-20 text-center">
      <CheckCircle2 className="mx-auto size-12 text-emerald-600" />
      <p className="eyebrow mt-5 text-clay">Test order placed</p>
      <h1 className="display mt-3 text-[42px] text-ink sm:text-5xl">Thank you</h1>
      <p className="mt-4 text-sm text-muted-foreground">Order <span className="font-medium text-ink">{order}</span>{total ? <> · {formatINR(total)}</> : null}</p>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">This was a test-mode checkout. No real payment was collected. Razorpay live/test key integration is the next production step.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/shop" className="inline-flex h-11 items-center rounded-md bg-forest px-6 text-[10px] uppercase tracking-[0.18em] text-cream">Continue shopping</Link>
        <Link href="/" className="inline-flex h-11 items-center rounded-md border border-line px-6 text-[10px] uppercase tracking-[0.18em] text-ink">Home</Link>
      </div>
    </div>
  );
}
