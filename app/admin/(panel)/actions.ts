"use server";

import {
  CouponType,
  InventoryReason,
  OrderStatus,
  PaymentStatus,
  Prisma,
} from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { parseDateTimeLocalValue } from "@/components/admin/datetime";

const EDITOR_ROLES = new Set(["ADMIN", "MANAGER"]);

async function requireEditor() {
  const session = await auth();

  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  if (!EDITOR_ROLES.has(session.user.role)) {
    throw new Error("Forbidden");
  }

  return session;
}

function withNotice(
  path: string,
  key: "saved" | "error",
  message: string
): string {
  const [base, query = ""] = path.split("?");
  const params = new URLSearchParams(query);
  params.set(key, message);
  return `${base}?${params.toString()}`;
}

function fail(path: string, message: string): never {
  redirect(withNotice(path, "error", message));
}

function success(path: string, message: string): never {
  redirect(withNotice(path, "saved", message));
}

function readText(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

function readOptionalText(formData: FormData, key: string): string | null {
  const value = readText(formData, key);
  return value ? value : null;
}

function readInt(formData: FormData, key: string): number | null {
  const raw = readText(formData, key);
  if (!raw) return null;

  const value = Number(raw);
  return Number.isInteger(value) ? value : null;
}

function readIntWithFallback(
  formData: FormData,
  key: string,
  fallback: number
): number | null {
  const raw = readText(formData, key);
  if (!raw) return fallback;

  const value = Number(raw);
  return Number.isInteger(value) ? value : null;
}

function readMoney(formData: FormData, key: string): number | null {
  const raw = readText(formData, key);
  if (!raw) return null;

  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) return null;

  return Math.round(value * 100) / 100;
}

function isChecked(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true";
}

function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^\w/, (character) => character.toUpperCase());
}

const ORDER_STATUSES = Object.values(OrderStatus);
const PAYMENT_STATUSES = Object.values(PaymentStatus);
const COUPON_TYPES = Object.values(CouponType);

function parseOrderStatus(value: string): OrderStatus | null {
  return ORDER_STATUSES.includes(value as OrderStatus)
    ? (value as OrderStatus)
    : null;
}

function parsePaymentStatus(value: string): PaymentStatus | null {
  return PAYMENT_STATUSES.includes(value as PaymentStatus)
    ? (value as PaymentStatus)
    : null;
}

function parseCouponType(value: string): CouponType | null {
  return COUPON_TYPES.includes(value as CouponType)
    ? (value as CouponType)
    : null;
}

function revalidateProduct(id?: string) {
  revalidatePath("/admin/products");
  revalidatePath("/admin/inventory");
  revalidatePath("/admin/analytics");
  if (id) revalidatePath(`/admin/products/${id}`);
}

function revalidateOrder(id?: string) {
  revalidatePath("/admin/orders");
  revalidatePath("/admin/analytics");
  if (id) revalidatePath(`/admin/orders/${id}`);
}

function revalidateContent() {
  revalidatePath("/admin/content");
}

// ─────────────────────────────────────────────────────────────
// Products
// ─────────────────────────────────────────────────────────────

export async function updateProductAction(formData: FormData) {
  const session = await requireEditor();

  const id = readText(formData, "id");
  const fallback = id ? `/admin/products/${id}` : "/admin/products";

  if (!id) fail("/admin/products", "Missing product id.");

  const name = readText(formData, "name");
  const description = readText(formData, "description");
  const price = readMoney(formData, "price");
  const compareAtPriceRaw = readText(formData, "compareAtPrice");
  const compareAtPrice = compareAtPriceRaw
    ? readMoney(formData, "compareAtPrice")
    : null;
  const stock = readInt(formData, "stock");
  const lowStockThreshold = readInt(formData, "lowStockThreshold");
  const categoryId = readText(formData, "categoryId");
  const seoTitle = readOptionalText(formData, "seoTitle");
  const seoDesc = readOptionalText(formData, "seoDesc");

  if (!name) fail(fallback, "Product name is required.");
  if (!description) fail(fallback, "Description is required.");
  if (price === null) fail(fallback, "Enter a valid price.");
  if (compareAtPriceRaw && compareAtPrice === null) {
    fail(fallback, "Enter a valid compare-at price.");
  }
  if (stock === null || stock < 0) {
    fail(fallback, "Stock must be a whole number of 0 or more.");
  }
  if (lowStockThreshold === null || lowStockThreshold < 0) {
    fail(fallback, "Low-stock threshold must be a whole number of 0 or more.");
  }
  if (!categoryId) fail(fallback, "Choose a category.");

  const [existing, category] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      select: { stock: true },
    }),
    prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    }),
  ]);

  if (!existing) fail("/admin/products", "Product not found.");
  if (!category) fail(fallback, "Choose a valid category.");

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: {
        name,
        description,
        price,
        compareAtPrice,
        stock,
        lowStockThreshold,
        categoryId,
        isActive: isChecked(formData, "isActive"),
        isFeatured: isChecked(formData, "isFeatured"),
        seoTitle,
        seoDesc,
      },
    });

    if (existing.stock !== stock) {
      await tx.inventoryLog.create({
        data: {
          productId: id,
          change: stock - existing.stock,
          stockAfter: stock,
          reason: InventoryReason.ADJUSTMENT,
          note: "Stock updated from the product editor",
          userId: session.user.id,
        },
      });
    }
  });

  revalidateProduct(id);
  success(fallback, "Product saved.");
}

export async function toggleProductActiveAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  if (!id) return;

  const product = await prisma.product.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!product) return;

  await prisma.product.update({
    where: { id },
    data: { isActive: !product.isActive },
  });

  revalidateProduct(id);
}

export async function toggleProductFeaturedAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  if (!id) return;

  const product = await prisma.product.findUnique({
    where: { id },
    select: { isFeatured: true },
  });
  if (!product) return;

  await prisma.product.update({
    where: { id },
    data: { isFeatured: !product.isFeatured },
  });

  revalidateProduct(id);
}

// ─────────────────────────────────────────────────────────────
// Orders
// ─────────────────────────────────────────────────────────────

export async function updateOrderStatusAction(formData: FormData) {
  const session = await requireEditor();

  const id = readText(formData, "id");
  const fallback = id ? `/admin/orders/${id}` : "/admin/orders";

  if (!id) fail("/admin/orders", "Missing order id.");

  const status = parseOrderStatus(readText(formData, "status"));
  if (!status) fail(fallback, "Choose a valid order status.");

  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      status: true,
      shippedAt: true,
      deliveredAt: true,
      cancelledAt: true,
    },
  });

  if (!order) fail("/admin/orders", "Order not found.");

  const note = readText(formData, "message");
  const changed = order.status !== status;

  if (!changed && !note) {
    success(fallback, `Order is already ${formatEnumLabel(status)}.`);
  }

  const now = new Date();
  const data: Prisma.OrderUpdateInput = { status };

  if (status === OrderStatus.SHIPPED && !order.shippedAt) {
    data.shippedAt = now;
  }
  if (status === OrderStatus.DELIVERED) {
    if (!order.shippedAt) data.shippedAt = now;
    if (!order.deliveredAt) data.deliveredAt = now;
  }
  if (status === OrderStatus.CANCELLED && !order.cancelledAt) {
    data.cancelledAt = now;
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id }, data });

    await tx.orderEvent.create({
      data: {
        orderId: id,
        status,
        message:
          note ||
          `Status changed from ${formatEnumLabel(order.status)} to ${formatEnumLabel(status)}.`,
        createdBy: session.user.email ?? session.user.name ?? "Staff",
      },
    });
  });

  revalidateOrder(id);
  success(
    fallback,
    changed
      ? `Order marked ${formatEnumLabel(status)}.`
      : "Order note added."
  );
}

export async function updatePaymentStatusAction(formData: FormData) {
  const session = await requireEditor();

  const id = readText(formData, "id");
  const fallback = id ? `/admin/orders/${id}` : "/admin/orders";

  if (!id) fail("/admin/orders", "Missing order id.");

  const paymentStatus = parsePaymentStatus(
    readText(formData, "paymentStatus")
  );
  if (!paymentStatus) fail(fallback, "Choose a valid payment status.");

  const order = await prisma.order.findUnique({
    where: { id },
    select: { status: true, paymentStatus: true },
  });

  if (!order) fail("/admin/orders", "Order not found.");

  if (order.paymentStatus === paymentStatus) {
    success(
      fallback,
      `Payment is already ${formatEnumLabel(paymentStatus)}.`
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.order.update({
      where: { id },
      data: { paymentStatus },
    });

    await tx.orderEvent.create({
      data: {
        orderId: id,
        status: order.status,
        message: `Payment marked ${formatEnumLabel(paymentStatus)}.`,
        createdBy: session.user.email ?? session.user.name ?? "Staff",
      },
    });
  });

  revalidateOrder(id);
  success(fallback, `Payment marked ${formatEnumLabel(paymentStatus)}.`);
}

export async function updateOrderTrackingAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  const fallback = id ? `/admin/orders/${id}` : "/admin/orders";

  if (!id) fail("/admin/orders", "Missing order id.");

  const trackingNumber = readOptionalText(formData, "trackingNumber");
  const carrier = readOptionalText(formData, "carrier");
  const trackingUrl = readOptionalText(formData, "trackingUrl");

  if (trackingUrl && !/^https?:\/\//i.test(trackingUrl)) {
    fail(fallback, "Tracking URL must start with http:// or https://.");
  }

  const order = await prisma.order.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!order) fail("/admin/orders", "Order not found.");

  await prisma.order.update({
    where: { id },
    data: { trackingNumber, carrier, trackingUrl },
  });

  revalidateOrder(id);
  success(fallback, "Tracking details saved.");
}

export async function updateOrderNotesAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  const fallback = id ? `/admin/orders/${id}` : "/admin/orders";

  if (!id) fail("/admin/orders", "Missing order id.");

  const notes = readOptionalText(formData, "notes");

  const order = await prisma.order.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!order) fail("/admin/orders", "Order not found.");

  await prisma.order.update({
    where: { id },
    data: { notes },
  });

  revalidateOrder(id);
  success(fallback, "Order notes saved.");
}

// ─────────────────────────────────────────────────────────────
// Inventory
// ─────────────────────────────────────────────────────────────

export async function adjustInventoryAction(formData: FormData) {
  const session = await requireEditor();

  const productId = readText(formData, "productId");
  const mode = readText(formData, "mode");
  const value = readInt(formData, "value");
  const note = readOptionalText(formData, "note");

  if (!productId) fail("/admin/inventory", "Missing product id.");

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { stock: true, name: true },
  });

  if (!product) fail("/admin/inventory", "Product not found.");

  let delta: number;
  let stockAfter: number;
  let reason: InventoryReason;

  if (mode === "restock") {
    if (value === null || value <= 0) {
      fail("/admin/inventory", "Enter a quantity greater than zero to restock.");
    }
    delta = value;
    stockAfter = product.stock + delta;
    reason = InventoryReason.RESTOCK;
  } else if (mode === "adjust") {
    if (value === null || value < 0) {
      fail("/admin/inventory", "Enter the new stock level, zero or more.");
    }
    stockAfter = value;
    delta = stockAfter - product.stock;
    reason = InventoryReason.ADJUSTMENT;
  } else {
    fail("/admin/inventory", "Choose restock or adjustment.");
  }

  if (delta === 0) {
    success("/admin/inventory", `${product.name} is already at ${stockAfter}.`);
  }

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id: productId },
      data: { stock: stockAfter },
    });

    await tx.inventoryLog.create({
      data: {
        productId,
        change: delta,
        stockAfter,
        reason,
        note,
        userId: session.user.id,
      },
    });
  });

  revalidateProduct(productId);
  success(
    "/admin/inventory",
    `${product.name} stock ${delta > 0 ? "increased" : "decreased"} by ${Math.abs(delta)} to ${stockAfter}.`
  );
}

// ─────────────────────────────────────────────────────────────
// Collections
// ─────────────────────────────────────────────────────────────

export async function updateCollectionAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  if (!id) fail("/admin/collections", "Missing collection id.");

  const name = readText(formData, "name");
  const description = readOptionalText(formData, "description");
  const sortOrder = readIntWithFallback(formData, "sortOrder", 0);

  if (!name) fail("/admin/collections", "Collection name is required.");
  if (sortOrder === null) {
    fail("/admin/collections", "Sort order must be a whole number.");
  }

  const collection = await prisma.collection.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!collection) fail("/admin/collections", "Collection not found.");

  await prisma.collection.update({
    where: { id },
    data: {
      name,
      description,
      sortOrder,
      isActive: isChecked(formData, "isActive"),
      isFeatured: isChecked(formData, "isFeatured"),
    },
  });

  revalidatePath("/admin/collections");
  success("/admin/collections", "Collection saved.");
}

// ─────────────────────────────────────────────────────────────
// Content — banners, homepage sections, FAQs
// ─────────────────────────────────────────────────────────────

export async function updateBannerAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  if (!id) fail("/admin/content", "Missing banner id.");

  const headline = readText(formData, "headline");
  const sortOrder = readIntWithFallback(formData, "sortOrder", 0);

  if (!headline) fail("/admin/content", "Banner headline is required.");
  if (sortOrder === null) {
    fail("/admin/content", "Sort order must be a whole number.");
  }

  const banner = await prisma.banner.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!banner) fail("/admin/content", "Banner not found.");

  await prisma.banner.update({
    where: { id },
    data: {
      eyebrow: readOptionalText(formData, "eyebrow"),
      headline,
      subheadline: readOptionalText(formData, "subheadline"),
      ctaLabel: readOptionalText(formData, "ctaLabel"),
      ctaHref: readOptionalText(formData, "ctaHref"),
      image: readOptionalText(formData, "image"),
      bgColor: readOptionalText(formData, "bgColor"),
      sortOrder,
      isActive: isChecked(formData, "isActive"),
    },
  });

  revalidateContent();
  success("/admin/content", "Banner saved.");
}

export async function toggleBannerAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  if (!id) return;

  const banner = await prisma.banner.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!banner) return;

  await prisma.banner.update({
    where: { id },
    data: { isActive: !banner.isActive },
  });

  revalidateContent();
}

export async function updateHomepageSectionAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  if (!id) fail("/admin/content", "Missing homepage section id.");

  const sortOrder = readIntWithFallback(formData, "sortOrder", 0);
  if (sortOrder === null) {
    fail("/admin/content", "Sort order must be a whole number.");
  }

  const section = await prisma.homepageSection.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!section) fail("/admin/content", "Homepage section not found.");

  await prisma.homepageSection.update({
    where: { id },
    data: {
      title: readOptionalText(formData, "title"),
      subtitle: readOptionalText(formData, "subtitle"),
      sortOrder,
      isVisible: isChecked(formData, "isVisible"),
    },
  });

  revalidateContent();
  success("/admin/content", "Homepage section saved.");
}

export async function toggleHomepageSectionAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  if (!id) return;

  const section = await prisma.homepageSection.findUnique({
    where: { id },
    select: { isVisible: true },
  });
  if (!section) return;

  await prisma.homepageSection.update({
    where: { id },
    data: { isVisible: !section.isVisible },
  });

  revalidateContent();
}

export async function toggleFaqAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  if (!id) return;

  const faq = await prisma.faq.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!faq) return;

  await prisma.faq.update({
    where: { id },
    data: { isActive: !faq.isActive },
  });

  revalidateContent();
}

// ─────────────────────────────────────────────────────────────
// Coupons
// ─────────────────────────────────────────────────────────────

function couponDataFromForm(formData: FormData, fallback: string) {
  const code = readText(formData, "code").toUpperCase();
  const type = parseCouponType(readText(formData, "type"));
  const value = readMoney(formData, "value");
  const minOrderRaw = readText(formData, "minOrder");
  const minOrder = minOrderRaw ? readMoney(formData, "minOrder") : null;
  const maxUses = readInt(formData, "maxUses");
  const startsAtRaw = readText(formData, "startsAt");
  const expiresAtRaw = readText(formData, "expiresAt");
  const startsAt = parseDateTimeLocalValue(startsAtRaw);
  const expiresAt = parseDateTimeLocalValue(expiresAtRaw);

  if (!/^[A-Z0-9_-]{3,40}$/.test(code)) {
    fail(
      fallback,
      "Coupon code must be 3–40 letters, numbers, dashes or underscores."
    );
  }
  if (!type) fail(fallback, "Choose a coupon type.");
  if (value === null) fail(fallback, "Enter a valid coupon value.");

  if (type === CouponType.PERCENTAGE && (value <= 0 || value > 100)) {
    fail(fallback, "Percentage coupons need a value between 1 and 100.");
  }
  if (type === CouponType.FIXED && value <= 0) {
    fail(fallback, "Fixed coupons need a value greater than zero.");
  }
  if (minOrderRaw && minOrder === null) {
    fail(fallback, "Enter a valid minimum order value.");
  }
  if (maxUses !== null && maxUses <= 0) {
    fail(fallback, "Maximum uses must be greater than zero.");
  }
  if (startsAtRaw && !startsAt) {
    fail(fallback, "Enter a valid start date.");
  }
  if (expiresAtRaw && !expiresAt) {
    fail(fallback, "Enter a valid expiry date.");
  }
  if (startsAt && expiresAt && startsAt >= expiresAt) {
    fail(fallback, "Expiry must be after the start date.");
  }

  return {
    code,
    description: readOptionalText(formData, "description"),
    type,
    value: type === CouponType.FREE_SHIPPING ? 0 : value,
    minOrder,
    maxUses,
    firstOrderOnly: isChecked(formData, "firstOrderOnly"),
    startsAt,
    expiresAt,
    isActive: isChecked(formData, "isActive"),
  };
}

export async function createCouponAction(formData: FormData) {
  await requireEditor();

  const data = couponDataFromForm(formData, "/admin/coupons");

  try {
    await prisma.coupon.create({ data });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      fail("/admin/coupons", "A coupon with that code already exists.");
    }
    throw error;
  }

  revalidatePath("/admin/coupons");
  success("/admin/coupons", `Coupon ${data.code} created.`);
}

export async function updateCouponAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  if (!id) fail("/admin/coupons", "Missing coupon id.");

  const data = couponDataFromForm(formData, "/admin/coupons");

  const coupon = await prisma.coupon.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!coupon) fail("/admin/coupons", "Coupon not found.");

  try {
    await prisma.coupon.update({ where: { id }, data });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      fail("/admin/coupons", "A coupon with that code already exists.");
    }
    throw error;
  }

  revalidatePath("/admin/coupons");
  success("/admin/coupons", `Coupon ${data.code} saved.`);
}

export async function toggleCouponAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  if (!id) return;

  const coupon = await prisma.coupon.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!coupon) return;

  await prisma.coupon.update({
    where: { id },
    data: { isActive: !coupon.isActive },
  });

  revalidatePath("/admin/coupons");
}

// ─────────────────────────────────────────────────────────────
// Settings
// ─────────────────────────────────────────────────────────────

export async function updateSiteSettingAction(formData: FormData) {
  await requireEditor();

  const id = readText(formData, "id");
  const raw = String(formData.get("value") ?? "");

  if (!id) fail("/admin/settings", "Missing setting id.");
  if (!raw.trim()) fail("/admin/settings", "Setting value is required.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    fail(
      "/admin/settings",
      "That value is not valid JSON. Check quotes, commas and brackets."
    );
  }

  const setting = await prisma.siteSetting.findUnique({
    where: { id },
    select: { id: true, key: true },
  });
  if (!setting) fail("/admin/settings", "Setting not found.");

  await prisma.siteSetting.update({
    where: { id },
    data: {
      value: parsed === null ? Prisma.JsonNull : (parsed as Prisma.InputJsonValue),
    },
  });

  revalidatePath("/admin/settings");
  success("/admin/settings", `${setting.key} saved.`);
}
