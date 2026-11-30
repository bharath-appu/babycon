import { createHmac, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/db";

/**
 * Verify a hex HMAC SHA256 signature against the expected digest without
 * leaking timing information. Returns false for malformed signatures.
 */
export function verifyHmacSignature(payload: string, signature: string, secret: string): boolean {
  const provided = signature.trim();
  if (!/^[a-f0-9]{64}$/i.test(provided)) return false;

  const expected = createHmac("sha256", secret).update(payload, "utf8").digest("hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  const providedBuffer = Buffer.from(provided, "hex");

  if (expectedBuffer.length !== providedBuffer.length) return false;
  return timingSafeEqual(expectedBuffer, providedBuffer);
}

type MarkOrderPaidInput = {
  orderId: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  message?: string;
};

/**
 * Mark an order paid exactly once. Stock was already decremented when the
 * order was created, so nothing inventory-related happens here.
 */
export async function markOrderPaid(input: MarkOrderPaidInput) {
  return prisma.$transaction(async (tx) => {
    const update = await tx.order.updateMany({
      where: { id: input.orderId, paymentStatus: { not: "PAID" } },
      data: {
        paymentStatus: "PAID",
        status: "CONFIRMED",
        ...(input.razorpayOrderId ? { razorpayOrderId: input.razorpayOrderId } : {}),
        ...(input.razorpayPaymentId ? { razorpayPaymentId: input.razorpayPaymentId } : {}),
        ...(input.razorpaySignature ? { razorpaySignature: input.razorpaySignature } : {}),
      },
    });

    if (update.count > 0) {
      await tx.orderEvent.create({
        data: {
          orderId: input.orderId,
          status: "CONFIRMED",
          message: input.message ?? "Payment captured",
        },
      });
    }

    return {
      changed: update.count > 0,
      order: await tx.order.findUnique({
        where: { id: input.orderId },
        select: { id: true, orderNumber: true, total: true, paymentStatus: true },
      }),
    };
  });
}
