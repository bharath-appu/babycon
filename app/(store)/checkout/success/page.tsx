import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  Package,
  Truck,
} from "lucide-react";
import type { PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/format";

export const instant = false;

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

type StatusView = {
  icon: typeof CheckCircle2;
  iconClass: string;
  eyebrow: string;
  heading: string;
  message: string;
};

const STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
  PARTIALLY_REFUNDED: "Partially refunded",
};

function statusView(paymentStatus: PaymentStatus | null, found: boolean, hasRazorpayOrder: boolean): StatusView {
  if (!found) {
    return {
      icon: AlertCircle,
      iconClass: "text-amber-600",
      eyebrow: "Order lookup",
      heading: "Thank you",
      message:
        "We couldn't load the latest payment status for this order. If you just completed payment, it may take a moment to update.",
    };
  }

  switch (paymentStatus) {
    case "PAID":
      return {
        icon: CheckCircle2,
        iconClass: "text-emerald-600",
        eyebrow: "Payment confirmed",
        heading: "Thank you",
        message:
          "Your payment was received and your order is confirmed. We'll email you as soon as it ships.",
      };
    case "FAILED":
      return {
        icon: AlertCircle,
        iconClass: "text-red-600",
        eyebrow: "Payment failed",
        heading: "Payment didn't go through",
        message:
          "Your order is saved, but the payment was not completed. Please return to checkout to try again.",
      };
    case "REFUNDED":
    case "PARTIALLY_REFUNDED":
      return {
        icon: AlertCircle,
        iconClass: "text-amber-600",
        eyebrow: "Refund recorded",
        heading: "Refund processed",
        message:
          "A refund has been recorded for this order. It may take a few business days to appear on your statement.",
      };
    case "PENDING":
    default:
      if (!hasRazorpayOrder) {
        return {
          icon: CheckCircle2,
          iconClass: "text-emerald-600",
          eyebrow: "Test order placed",
          heading: "Thank you",
          message: "This was a test-mode checkout. No real payment was collected.",
        };
      }
      return {
        icon: Clock,
        iconClass: "text-amber-600",
        eyebrow: "Payment pending",
        heading: "Order received",
        message:
          "We haven't received your payment yet. If money was deducted, it may take a moment to reflect. Contact support if it doesn't update.",
      };
  }
}

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const sp = await searchParams;
  const orderNumber = one(sp.order);
  const parsedTotal = Number(one(sp.total) ?? 0);

  const order = orderNumber
    ? await prisma.order.findUnique({
        where: { orderNumber },
        select: {
          orderNumber: true,
          total: true,
          paymentStatus: true,
          razorpayOrderId: true,
        },
      })
    : null;

  const total = order ? Number(order.total) : Number.isFinite(parsedTotal) ? parsedTotal : 0;
  const isTestOrder = Boolean(order && order.paymentStatus === "PENDING" && !order.razorpayOrderId);
  const view = statusView(order?.paymentStatus ?? null, Boolean(order), Boolean(order?.razorpayOrderId));
  const Icon = view.icon;
  const displayOrder = order?.orderNumber ?? orderNumber ?? "BC-PENDING";

  return (
    <div className="container-x py-16 sm:py-24">
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-mint ring-8 ring-mint/40">
          <Icon className={`size-10 ${view.iconClass}`} />
        </span>
        <p className="eyebrow mt-6 text-coral">{view.eyebrow}</p>
        <h1 className="display mt-3 text-[42px] text-ink sm:text-[56px]">{view.heading}</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          Order <span className="font-semibold text-ink">{displayOrder}</span>
          {total ? <> · {formatINR(total)}</> : null}
        </p>
        {order ? (
          <p className="mx-auto mt-4 inline-flex rounded-full border border-line px-3 py-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            Payment: {isTestOrder ? "Test order" : STATUS_LABEL[order.paymentStatus]}
          </p>
        ) : null}
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
          {view.message}
        </p>

        {order && order.paymentStatus === "PAID" ? (
          <div className="mt-8 rounded-3xl border border-line bg-white p-6 text-left shadow-sm">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { icon: Mail, title: "Confirmation", text: "Sent to your inbox" },
                { icon: Package, title: "Packed", text: "Within 1–2 days" },
                { icon: Truck, title: "Delivery", text: "3–7 business days" },
              ].map(({ icon: ItemIcon, title, text }) => (
                <div key={title} className="text-center sm:text-left">
                  <span className="mx-auto flex size-9 items-center justify-center rounded-full bg-peach sm:mx-0">
                    <ItemIcon className="size-4 text-coral" />
                  </span>
                  <p className="mt-2 text-[12px] font-semibold text-ink">{title}</p>
                  <p className="text-[11px] text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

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
