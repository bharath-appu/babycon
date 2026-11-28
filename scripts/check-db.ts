import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Sequential on purpose: the local Prisma Postgres proxy shares one
  // connection and cannot handle parallel prepared statements.
  const users = await prisma.user.count();
  const products = await prisma.product.count();
  const images = await prisma.productImage.count();
  const categories = await prisma.category.count();
  const collections = await prisma.collection.count();
  const orders = await prisma.order.count();
  const orderItems = await prisma.orderItem.count();
  const reviews = await prisma.review.count();
  const coupons = await prisma.coupon.count();
  const faqs = await prisma.faq.count();
  const banners = await prisma.banner.count();
  const sections = await prisma.homepageSection.count();
  const settings = await prisma.siteSetting.count();
  const subscribers = await prisma.newsletterSubscriber.count();
  const messages = await prisma.contactMessage.count();

  console.log("── Table counts ─────────────────────────────");
  console.table({ users, products, images, categories, collections, orders, orderItems, reviews, coupons, faqs, banners, sections, settings, subscribers, messages });

  const admin = await prisma.user.findUnique({ where: { email: "admin@babycon.in" } });
  const passwordOk = admin?.passwordHash
    ? await bcrypt.compare("BabyconAdmin2026!", admin.passwordHash)
    : false;
  console.log("\n── Admin ────────────────────────────────────");
  console.log({ email: admin?.email, role: admin?.role, passwordOk });

  const product = await prisma.product.findFirst({
    where: { slug: "muslin-cloth-1" },
    include: { images: true, collections: true, category: true },
  });
  console.log("\n── Product relation check ───────────────────");
  console.log({
    name: product?.name,
    price: product?.price.toString(),
    compareAt: product?.compareAtPrice?.toString(),
    category: product?.category.name,
    images: product?.images.length,
    collections: product?.collections.map((c) => c.slug),
    firstAlt: product?.images[0]?.altText,
  });

  const order = await prisma.order.findFirst({
    include: { items: true, events: true, user: true },
    orderBy: { createdAt: "desc" },
  });
  console.log("\n── Order relation check ─────────────────────");
  console.log({
    orderNumber: order?.orderNumber,
    customer: order?.user?.name,
    status: order?.status,
    payment: order?.paymentStatus,
    total: order?.total.toString(),
    items: order?.items.length,
    events: order?.events.length,
    addressCity: (order?.shippingAddress as { city?: string })?.city,
  });

  const revenue = await prisma.order.aggregate({
    where: { paymentStatus: "PAID" },
    _sum: { total: true },
  });
  console.log("\n── Revenue (paid) ───────────────────────────");
  console.log("₹" + (revenue._sum.total?.toString() ?? "0"));

  const lowStock = await prisma.product.count({ where: { stock: { lt: 10 } } });
  console.log("Low stock products (<10):", lowStock);

  const invalidImages = await prisma.productImage.count({ where: { OR: [{ altText: "" }, { url: "" }] } });
  console.log("Images missing alt/url:", invalidImages);

  const topProducts = await prisma.product.findMany({
    orderBy: { soldCount: "desc" },
    take: 3,
    select: { name: true, soldCount: true, price: true },
  });
  console.log("\nTop sellers:", topProducts.map((p) => `${p.name} (${p.soldCount})`).join(", "));

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
