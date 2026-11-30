import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

const CART_COOKIE = "bc_cart";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const itemSchema = z.object({
  productId: z.string().min(1).max(64),
  quantity: z.coerce.number().int().min(1).max(10),
  size: z.string().trim().max(64).optional().nullable(),
  color: z.string().trim().max(64).optional().nullable(),
});

const bodySchema = z.object({
  items: z.array(itemSchema).max(50),
});

type SavedItem = {
  key: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  size: string | null;
  color: string | null;
  stock: number;
};

function readSession(request: NextRequest) {
  const value = request.cookies.get(CART_COOKIE)?.value;
  return value && UUID_PATTERN.test(value) ? value : undefined;
}

function respond(body: unknown, sessionId?: string) {
  const response = NextResponse.json(body);
  if (sessionId) {
    response.cookies.set(CART_COOKIE, sessionId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: COOKIE_MAX_AGE,
      secure: process.env.NODE_ENV === "production",
    });
  }
  return response;
}

async function loadItems(sessionId: string): Promise<SavedItem[]> {
  const rows = await prisma.cartItem.findMany({
    where: { sessionId, product: { isActive: true } },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    include: {
      product: {
        select: {
          slug: true,
          name: true,
          price: true,
          stock: true,
          images: {
            select: { url: true },
            orderBy: { sortOrder: "asc" },
            take: 1,
          },
        },
      },
    },
  });

  return rows.map((row) => ({
    key: [row.productId, row.size ?? "", row.color ?? ""].join("::"),
    productId: row.productId,
    slug: row.product.slug,
    name: row.product.name,
    price: Number(row.product.price),
    image: row.product.images[0]?.url ?? "",
    quantity: row.quantity,
    size: row.size,
    color: row.color,
    stock: row.product.stock,
  }));
}

export async function GET(request: NextRequest) {
  const sessionId = readSession(request);
  if (!sessionId) {
    return respond({ items: [] }, crypto.randomUUID());
  }

  return respond({ items: await loadItems(sessionId) });
}

export async function PUT(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid cart data" }, { status: 400 });
  }

  const sessionId = readSession(request) ?? crypto.randomUUID();

  const productIds = [...new Set(parsed.data.items.map((item) => item.productId))];
  const activeProducts = productIds.length
    ? await prisma.product.findMany({
        where: { id: { in: productIds }, isActive: true },
        select: { id: true },
      })
    : [];
  const activeIds = new Set(activeProducts.map((product) => product.id));

  const merged = new Map<
    string,
    { productId: string; quantity: number; size: string | null; color: string | null }
  >();

  for (const item of parsed.data.items) {
    if (!activeIds.has(item.productId)) continue;

    const size = item.size?.trim() || null;
    const color = item.color?.trim() || null;
    const key = [item.productId, size ?? "", color ?? ""].join("::");
    const quantity = Math.min(10, Math.max(1, Math.trunc(item.quantity)));
    const existing = merged.get(key);

    if (existing) {
      existing.quantity = Math.min(10, existing.quantity + quantity);
    } else {
      merged.set(key, { productId: item.productId, quantity, size, color });
    }
  }

  const rows: Prisma.CartItemCreateManyInput[] = [...merged.values()].map(
    (item) => ({
      sessionId,
      productId: item.productId,
      quantity: item.quantity,
      size: item.size,
      color: item.color,
    }),
  );

  await prisma.$transaction(async (tx) => {
    await tx.cartItem.deleteMany({ where: { sessionId } });
    if (rows.length > 0) {
      await tx.cartItem.createMany({ data: rows });
    }
  });

  return respond({ items: await loadItems(sessionId) }, sessionId);
}

export async function DELETE(request: NextRequest) {
  const sessionId = readSession(request);
  if (sessionId) {
    await prisma.cartItem.deleteMany({ where: { sessionId } });
  }

  return NextResponse.json({ ok: true });
}
