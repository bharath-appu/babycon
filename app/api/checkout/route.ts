import { NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

const schema = z.object({
  email: z.string().email(),
  phone: z.string().min(8),
  fullName: z.string().min(2),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().min(4),
  items: z.array(z.object({
    productId: z.string().min(1),
    quantity: z.number().int().min(1).max(10),
    size: z.string().optional(),
    color: z.string().optional(),
  })).min(1),
});

const razorpayOrderSchema = z.object({
  id: z.string().min(1),
  amount: z.number().optional(),
  currency: z.string().optional(),
  receipt: z.string().optional(),
  status: z.string().optional(),
});

type RazorpayCredentials = { keyId: string; keySecret: string };

function orderNumber() {
  const d = new Date();
  const y = d.getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `BC-${y}-${rand}`;
}

function razorpayCredentials(): RazorpayCredentials | null {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  return keyId && keySecret ? { keyId, keySecret } : null;
}

async function createRazorpayOrder(input: {
  amount: number;
  receipt: string;
  orderId: string;
  credentials: RazorpayCredentials;
}) {
  const { keyId, keySecret } = input.credentials;
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: input.amount,
      currency: "INR",
      receipt: input.receipt,
      notes: { orderId: input.orderId },
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  const payload: unknown = await res.json().catch(() => null);
  const parsed = razorpayOrderSchema.safeParse(payload);

  if (!res.ok || !parsed.success) {
    const record = typeof payload === "object" && payload !== null ? (payload as Record<string, unknown>) : null;
    const errorRecord = typeof record?.error === "object" && record.error !== null
      ? (record.error as Record<string, unknown>)
      : null;
    const description = typeof errorRecord?.description === "string" ? errorRecord.description : "Unknown error";
    throw new Error(`Razorpay order creation failed (${res.status}): ${description}`);
  }

  return parsed.data;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid checkout data" }, { status: 400 });

  const { items, ...customer } = parsed.data;
  const ids = [...new Set(items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const orderItems: Prisma.OrderItemCreateManyOrderInput[] = [];
  let subtotal = 0;
  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product) return NextResponse.json({ error: "A product in your bag is unavailable." }, { status: 400 });
    if (product.stock < item.quantity) return NextResponse.json({ error: `${product.name} has insufficient stock.` }, { status: 400 });
    const price = Number(product.price);
    subtotal += price * item.quantity;
    orderItems.push({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      image: product.images[0]?.url,
      quantity: item.quantity,
      price,
      size: item.size,
      color: item.color,
    });
  }

  const shipping = subtotal >= 999 ? 0 : 79;
  const tax = Math.round(subtotal * 0.05 * 100) / 100;
  const total = subtotal + shipping + tax;
  const address = {
    fullName: customer.fullName, line1: customer.line1, line2: customer.line2,
    city: customer.city, state: customer.state, pincode: customer.pincode, phone: customer.phone,
  };

  const credentials = razorpayCredentials();

  const order = await prisma.$transaction(async (tx) => {
    for (const item of orderItems) {
      const updated = await tx.product.updateMany({
        where: { id: item.productId, isActive: true, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity }, soldCount: { increment: item.quantity } },
      });
      if (updated.count === 0) throw new Error(`OUT_OF_STOCK:${item.name}`);
    }
    return tx.order.create({
      data: {
        orderNumber: orderNumber(),
        email: customer.email,
        phone: customer.phone,
        status: "PENDING",
        paymentStatus: "PENDING",
        paymentMethod: "RAZORPAY",
        subtotal,
        shipping,
        tax,
        discount: 0,
        total,
        shippingAddress: address,
        billingAddress: address,
        items: { create: orderItems },
        events: {
          create: {
            status: "PENDING",
            message: credentials
              ? "Order placed. Awaiting Razorpay payment."
              : "Order placed (test checkout).",
          },
        },
      },
    });
  }).catch((error: unknown) => {
    if (error instanceof Error && error.message.startsWith("OUT_OF_STOCK:")) return null;
    throw error;
  });

  if (!order) {
    return NextResponse.json({ error: "A product in your bag just sold out. Please refresh your bag." }, { status: 409 });
  }

  if (!credentials) {
    return NextResponse.json({
      ok: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      total,
      razorpayKey: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "rzp_test_placeholder",
      testMode: true,
    });
  }

  let razorpayOrderId: string;
  try {
    const razorpayOrder = await createRazorpayOrder({
      amount: Math.round(total * 100),
      receipt: order.orderNumber,
      orderId: order.id,
      credentials,
    });
    razorpayOrderId = razorpayOrder.id;
  } catch (error) {
    console.error("Razorpay order creation failed", error);
    await prisma.$transaction(async (tx) => {
      await tx.order.delete({ where: { id: order.id } });
      for (const item of orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity }, soldCount: { decrement: item.quantity } },
        });
      }
    });
    return NextResponse.json(
      {
        ok: false,
        error: "We couldn't start the payment. Please try again.",
      },
      { status: 502 },
    );
  }

  await prisma.order.update({
    where: { id: order.id },
    data: { razorpayOrderId },
  });

  return NextResponse.json({
    ok: true,
    orderId: order.id,
    orderNumber: order.orderNumber,
    total,
    razorpayOrderId,
    razorpayKey: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? credentials.keyId,
    testMode: false,
  });
}
