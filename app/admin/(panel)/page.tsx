import type { Metadata } from "next";
import Image from "next/image";
import {
  ArrowUpRight,
  Boxes,
  CircleCheck,
  CircleExclamationPoint,
  Image as ImageIcon,
  IndianRupee,
  Layers,
  Mail,
  Package,
  ShoppingBag,
  Star,
  Ticket,
  Users,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { formatDate, formatDateTime, formatINR, initials } from "@/lib/format";
import { cn } from "cn";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const instant = false;

export const metadata: Metadata = {
  title: "Dashboard",
  description: "A live snapshot of the Babycon store.",
};

const statusTone: Record<string, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  CONFIRMED: "border-sky-200 bg-sky-50 text-sky-800",
  PROCESSING: "border-indigo-200 bg-indigo-50 text-indigo-800",
  SHIPPED: "border-blue-200 bg-blue-50 text-blue-800",
  DELIVERED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  CANCELLED: "border-rose-200 bg-rose-50 text-rose-800",
  REFUNDED: "border-stone-200 bg-stone-100 text-stone-700",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2 py-0.5 text-[8.5px] font-medium uppercase tracking-[0.12em]",
        statusTone[status] ?? statusTone.PENDING
      )}
    >
      {status.toLowerCase()}
    </span>
  );
}

function greetingForIndia() {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: "Asia/Kolkata",
    }).format(new Date())
  );

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function AdminDashboardPage() {
  const session = await auth();

  const productCount = await prisma.product.count();
  const activeProducts = await prisma.product.count({ where: { isActive: true } });
  const featuredProducts = await prisma.product.count({ where: { isFeatured: true } });
  const imageCount = await prisma.productImage.count();
  const categoryCount = await prisma.category.count();
  const collectionCount = await prisma.collection.count();

  const customerCount = await prisma.user.count({ where: { role: "CUSTOMER" } });
  const staffCount = await prisma.user.count({
    where: { role: { in: ["ADMIN", "MANAGER", "VIEWER"] } },
  });

  const orderCount = await prisma.order.count();
  const openOrders = await prisma.order.count({
    where: { status: { in: ["PENDING", "CONFIRMED", "PROCESSING"] } },
  });
  const paidOrders = await prisma.order.count({ where: { paymentStatus: "PAID" } });
  const revenue = await prisma.order.aggregate({
    where: { paymentStatus: "PAID" },
    _sum: { total: true },
  });

  const lowStock = await prisma.product.count({ where: { stock: { lt: 10 } } });
  const activeCoupons = await prisma.coupon.count({ where: { isActive: true } });
  const subscribers = await prisma.newsletterSubscriber.count();
  const newMessages = await prisma.contactMessage.count({ where: { status: "NEW" } });
  const reviewStats = await prisma.review.aggregate({
    where: { isApproved: true },
    _avg: { rating: true },
    _count: { _all: true },
  });

  const recentOrders = await prisma.order.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true } },
      items: { select: { quantity: true } },
    },
  });

  const topProducts = await prisma.product.findMany({
    take: 4,
    orderBy: { soldCount: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      soldCount: true,
      stock: true,
      price: true,
      images: {
        take: 1,
        orderBy: { sortOrder: "asc" },
        select: { url: true, altText: true },
      },
    },
  });

  const firstName = session?.user?.name?.split(" ")[0] ?? "there";
  const averageRating = reviewStats._avg.rating
    ? reviewStats._avg.rating.toFixed(1)
    : "—";

  const stats = [
    {
      label: "Paid revenue",
      value: formatINR(revenue._sum.total ?? 0),
      detail: `${paidOrders} paid orders`,
      icon: IndianRupee,
    },
    {
      label: "Orders",
      value: orderCount.toLocaleString("en-IN"),
      detail: `${openOrders} need attention`,
      icon: ShoppingBag,
    },
    {
      label: "Products",
      value: productCount.toLocaleString("en-IN"),
      detail: `${activeProducts} active · ${featuredProducts} featured`,
      icon: Package,
    },
    {
      label: "Customers",
      value: customerCount.toLocaleString("en-IN"),
      detail: `${subscribers} newsletter subscribers`,
      icon: Users,
    },
  ];

  const checklist = [
    { label: "PostgreSQL schema migrated", detail: "init · 28 Nov 2026" },
    { label: `${productCount} products seeded`, detail: "Prices, stock, sizes, colours" },
    { label: `${imageCount} images stored locally`, detail: "public/images/products" },
    { label: `${categoryCount} categories · ${collectionCount} collections`, detail: "Linked many-to-many" },
    { label: "Admin credentials verified", detail: "admin@babycon.in" },
    { label: "NextAuth JWT sessions", detail: "7-day staff access" },
  ];

  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="eyebrow text-clay">Overview</p>
          <h1 className="mt-2 font-serif text-[38px] font-light leading-[1.05] tracking-[-0.03em] text-ink sm:text-[46px]">
            {greetingForIndia()}, {firstName}.
          </h1>
          <p className="mt-2 text-[13px] text-muted-foreground">
            Here is the studio at a glance — {formatDate(new Date())}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-emerald-800">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-600" />
            </span>
            Database connected
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-ink/60">
            <CircleCheck className="size-3 text-clay" aria-hidden />
            Step 2 verified
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="gap-0 py-0">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                    {stat.label}
                  </p>
                  <span className="flex size-7 items-center justify-center rounded-full bg-sand text-clay">
                    <Icon className="size-3.5" aria-hidden />
                  </span>
                </div>
                <p className="mt-4 font-serif text-[30px] font-light leading-none tracking-[-0.02em] text-ink sm:text-[36px]">
                  {stat.value}
                </p>
                <p className="mt-2 text-[10.5px] text-muted-foreground">{stat.detail}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)]">
        <Card className="gap-0 py-0">
          <CardHeader className="flex-row items-start justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
            <div>
              <CardTitle role="heading" aria-level={2} className="font-serif text-[22px] font-light">
                Recent orders
              </CardTitle>
              <CardDescription className="mt-1 text-[11px]">
                The five latest orders across the store.
              </CardDescription>
            </div>
            <span className="mt-1 inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.14em] text-clay">
              Live
              <ArrowUpRight className="size-3" aria-hidden />
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table className="min-w-[620px]">
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-4 text-[9px] uppercase tracking-[0.14em] sm:pl-5">
                      Order
                    </TableHead>
                    <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                      Customer
                    </TableHead>
                    <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                      Placed
                    </TableHead>
                    <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                      Total
                    </TableHead>
                    <TableHead className="pr-4 text-[9px] uppercase tracking-[0.14em] sm:pr-5">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="pl-4 sm:pl-5">
                        <p className="text-[12px] font-medium text-ink">{order.orderNumber}</p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">
                          {order.items.reduce((sum, item) => sum + item.quantity, 0)} items ·{" "}
                          {order.paymentStatus.toLowerCase()}
                        </p>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sand text-[9px] font-medium text-ink/70">
                            {initials(order.user?.name ?? order.email)}
                          </span>
                          <div className="min-w-0">
                            <p className="max-w-[140px] truncate text-[12px] text-ink">
                              {order.user?.name ?? "Guest"}
                            </p>
                            <p className="max-w-[140px] truncate text-[10px] text-muted-foreground">
                              {order.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-[11px] text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </TableCell>
                      <TableCell className="text-[12px] font-medium text-ink">
                        {formatINR(order.total)}
                      </TableCell>
                      <TableCell className="pr-4 sm:pr-5">
                        <StatusBadge status={order.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-0 border-forest/10 bg-forest py-0 text-cream">
          <CardHeader className="border-b border-white/10 px-4 py-4 sm:px-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <CardTitle role="heading" aria-level={2} className="font-serif text-[22px] font-light text-cream">
                  Launch checklist
                </CardTitle>
                <CardDescription className="mt-1 text-[11px] text-cream/55">
                  Step 1–2 of the rebuild.
                </CardDescription>
              </div>
              <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[8.5px] uppercase tracking-[0.14em] text-cream/65">
                2 / 8
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <ul className="space-y-3.5">
              {checklist.map((item) => (
                <li key={item.label} className="flex items-start gap-2.5">
                  <CircleCheck className="mt-0.5 size-3.5 shrink-0 text-clay" aria-hidden />
                  <div>
                    <p className="text-[11.5px] leading-snug text-cream/90">{item.label}</p>
                    <p className="mt-0.5 text-[9.5px] text-cream/45">{item.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-md border border-white/10 bg-white/5 px-3 py-2.5">
              <p className="text-[8.5px] uppercase tracking-[0.16em] text-cream/40">Next up</p>
              <p className="mt-1 text-[11px] text-cream/75">
                Step 3 — the storefront, chapters and product pages.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="gap-0 py-0">
          <CardHeader className="border-b border-line px-4 py-4 sm:px-5">
            <CardTitle role="heading" aria-level={2} className="font-serif text-[21px] font-light">
              Catalog health
            </CardTitle>
            <CardDescription className="mt-1 text-[11px]">
              Everything the storefront will read from.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-4 sm:p-5">
            <div>
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="text-muted-foreground">Active products</span>
                <span className="font-medium text-ink">
                  {activeProducts} / {productCount}
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sand">
                <div
                  className="h-full rounded-full bg-forest"
                  style={{
                    width: `${productCount ? Math.round((activeProducts / productCount) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: "Images", value: imageCount, icon: ImageIcon },
                { label: "Categories", value: categoryCount, icon: Boxes },
                { label: "Collections", value: collectionCount, icon: Layers },
                { label: "Reviews", value: reviewStats._count._all, icon: Star },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-md border border-line bg-cream/60 px-3 py-2.5">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Icon className="size-3" aria-hidden />
                      <span className="text-[8.5px] uppercase tracking-[0.12em]">{item.label}</span>
                    </div>
                    <p className="mt-1.5 font-serif text-[22px] font-light leading-none text-ink">
                      {item.value}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 rounded-md border border-line px-3 py-2.5">
              <div className="flex items-center gap-2">
                {lowStock > 0 ? (
                  <CircleExclamationPoint className="size-3.5 text-amber-600" aria-hidden />
                ) : (
                  <CircleCheck className="size-3.5 text-emerald-600" aria-hidden />
                )}
                <span className="text-[10.5px] text-muted-foreground">Low stock (&lt; 10)</span>
              </div>
              <span className="text-[11px] font-medium text-ink">{lowStock}</span>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-md border border-line px-3 py-2.5">
              <div className="flex items-center gap-2">
                <Star className="size-3.5 fill-clay text-clay" aria-hidden />
                <span className="text-[10.5px] text-muted-foreground">Average rating</span>
              </div>
              <span className="text-[11px] font-medium text-ink">{averageRating} / 5</span>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="border-b border-line px-4 py-4 sm:px-5">
            <CardTitle role="heading" aria-level={2} className="font-serif text-[21px] font-light">
              Top sellers
            </CardTitle>
            <CardDescription className="mt-1 text-[11px]">
              By lifetime sold count.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <ul className="space-y-3">
              {topProducts.map((product, index) => (
                <li key={product.id} className="flex items-center gap-3">
                  <span className="w-3 text-[9px] tabular-nums text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-sand">
                    {product.images[0] ? (
                      <Image
                        src={product.images[0].url}
                        alt={product.images[0].altText}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[11.5px] text-ink">{product.name}</p>
                    <p className="mt-0.5 text-[9.5px] text-muted-foreground">
                      {formatINR(product.price)} · {product.stock} in stock
                    </p>
                  </div>
                  <span className="text-[10.5px] font-medium text-ink">
                    {product.soldCount}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="gap-0 py-0">
          <CardHeader className="border-b border-line px-4 py-4 sm:px-5">
            <CardTitle role="heading" aria-level={2} className="font-serif text-[21px] font-light">
              Store pulse
            </CardTitle>
            <CardDescription className="mt-1 text-[11px]">
              The quieter numbers behind the shop.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <ul className="space-y-1">
              {[
                { label: "Newsletter subscribers", value: subscribers, icon: Mail },
                { label: "New enquiries", value: newMessages, icon: Mail },
                { label: "Active coupons", value: activeCoupons, icon: Ticket },
                { label: "Team accounts", value: staffCount, icon: Users },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.label}
                    className="flex items-center justify-between gap-3 border-b border-line/70 py-2.5 last:border-b-0"
                  >
                    <span className="flex items-center gap-2.5 text-[10.5px] text-muted-foreground">
                      <Icon className="size-3.5 text-clay" aria-hidden />
                      {item.label}
                    </span>
                    <span className="text-[12px] font-medium text-ink">{item.value}</span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 rounded-md bg-sand/70 px-3 py-3">
              <p className="text-[8.5px] uppercase tracking-[0.16em] text-muted-foreground">
                Latest order
              </p>
              {recentOrders[0] ? (
                <>
                  <p className="mt-1 text-[11.5px] text-ink">{recentOrders[0].orderNumber}</p>
                  <p className="mt-0.5 text-[9.5px] text-muted-foreground">
                    {formatDateTime(recentOrders[0].createdAt)} · {formatINR(recentOrders[0].total)}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-[11px] text-muted-foreground">No orders yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-2 rounded-lg border border-dashed border-line bg-white/50 px-4 py-3 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>
          Seeded admin: <span className="text-ink">admin@babycon.in</span> · Manager and Viewer
          accounts are also ready.
        </span>
        <span className="uppercase tracking-[0.14em]">Razorpay test mode only</span>
      </div>
    </div>
  );
}
