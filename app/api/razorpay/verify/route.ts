import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { markOrderPaid, verifyHmacSignature } from "../payments";

const schema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
  orderId: z.string().min(1),
});

export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: "Payment verification is not configured." },
      { status: 500 },
    );
  }

  const body: unknown = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid payment data." }, { status: 400 });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = parsed.data;

  const validSignature = verifyHmacSignature(
    `${razorpay_order_id}|${razorpay_payment_id}`,
    razorpay_signature,
    secret,
  );
  if (!validSignature) {
    return NextResponse.json({ ok: false, error: "Invalid payment signature." }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      id: true,
      orderNumber: true,
      total: true,
      paymentStatus: true,
      razorpayOrderId: true,
    },
  });
  if (!order) {
    return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
  }

  if (!order.razorpayOrderId || order.razorpayOrderId !== razorpay_order_id) {
    return NextResponse.json(
      { ok: false, error: "Payment does not match this order." },
      { status: 400 },
    );
  }

  if (order.paymentStatus === "PAID") {
    return NextResponse.json({
      ok: true,
      orderNumber: order.orderNumber,
      total: Number(order.total),
      paymentStatus: "PAID",
      alreadyPaid: true,
    });
  }

  const result = await markOrderPaid({
    orderId: order.id,
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
  });

  if (!result.order) {
    return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    orderNumber: result.order.orderNumber,
    total: Number(result.order.total),
    paymentStatus: result.order.paymentStatus,
    alreadyPaid: !result.changed,
  });
}
