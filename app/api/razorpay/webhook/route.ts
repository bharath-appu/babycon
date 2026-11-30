import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { markOrderPaid, verifyHmacSignature } from "../payments";

type EntityInfo = {
  id: string | null;
  orderId: string | null;
  noteOrderId: string | null;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function readEntity(root: Record<string, unknown>, key: "payment" | "order"): EntityInfo | null {
  const payload = asRecord(root.payload);
  const holder = payload ? asRecord(payload[key]) : null;
  const entity = holder ? asRecord(holder.entity) : null;
  if (!entity) return null;

  const notes = asRecord(entity.notes);
  return {
    id: typeof entity.id === "string" ? entity.id : null,
    orderId: typeof entity.order_id === "string" ? entity.order_id : null,
    noteOrderId: notes && typeof notes.orderId === "string" ? notes.orderId : null,
  };
}

export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ ok: false, error: "Webhook is not configured." }, { status: 500 });
  }

  // Read the raw body before parsing — the signature is over the exact bytes.
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature")?.trim() ?? "";
  if (!signature || !verifyHmacSignature(rawBody, signature, secret)) {
    return NextResponse.json({ ok: false, error: "Invalid webhook signature." }, { status: 400 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid webhook payload." }, { status: 400 });
  }

  const root = asRecord(payload);
  if (!root) {
    return NextResponse.json({ ok: false, error: "Invalid webhook payload." }, { status: 400 });
  }

  const event = typeof root.event === "string" ? root.event : null;
  if (event !== "payment.captured" && event !== "order.paid") {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const payment = readEntity(root, "payment");
  const orderEntity = readEntity(root, "order");

  const razorpayOrderId = payment?.orderId ?? orderEntity?.id ?? null;
  const razorpayPaymentId = payment?.id ?? null;
  const noteOrderId = payment?.noteOrderId ?? orderEntity?.noteOrderId ?? null;

  let order = razorpayOrderId
    ? await prisma.order.findFirst({
        where: { razorpayOrderId },
        select: { id: true, orderNumber: true, razorpayOrderId: true },
      })
    : null;

  if (!order && noteOrderId) {
    order = await prisma.order.findUnique({
      where: { id: noteOrderId },
      select: { id: true, orderNumber: true, razorpayOrderId: true },
    });
  }

  if (!order) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  if (order.razorpayOrderId && razorpayOrderId && order.razorpayOrderId !== razorpayOrderId) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const result = await markOrderPaid({
    orderId: order.id,
    ...(razorpayOrderId ? { razorpayOrderId } : {}),
    ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
    ...(event === "order.paid" ? { message: "Payment captured (order.paid webhook)" } : {}),
  });

  return NextResponse.json({
    ok: true,
    orderNumber: result.order?.orderNumber ?? order.orderNumber,
    changed: result.changed,
  });
}
