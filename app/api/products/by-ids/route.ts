import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { PRODUCT_CARD_SELECT, toProductCard } from "@/lib/catalog";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ids = (searchParams.get("ids") ?? "").split(",").map((s) => s.trim()).filter(Boolean).slice(0, 50);
  if (ids.length === 0) return NextResponse.json({ products: [] });
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    select: PRODUCT_CARD_SELECT,
  });
  const byId = new Map(products.map((p) => [p.id, toProductCard(p)]));
  return NextResponse.json({ products: ids.map((id) => byId.get(id)).filter(Boolean) });
}
