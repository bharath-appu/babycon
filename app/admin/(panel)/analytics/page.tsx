import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { IndianRupee, Package, ShoppingBag, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDate, formatINR } from "@/lib/format";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSection } from "@/components/admin/admin-section";
import { StatusBadge } from "@/components/admin/status-badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const instant = false;
export const metadata: Metadata = { title: "Analytics", description: "Babycon revenue and catalog performance." };

export default async function AnalyticsPage() {
  await connection();
  const since = new Date();
  since.setDate(since.getDate() - 29);
  since.setHours(0, 0, 0, 0);

  const [revenue, orderCount, customerCount, productCount, byStatus, paidOrders, topProducts, recent] = await Promise.all([
    prisma.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { total: true } }),
    prisma.order.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.findMany({ where: { paymentStatus: "PAID", createdAt: { gte: since } }, select: { total: true, createdAt: true } }),
    prisma.product.findMany({ orderBy: { soldCount: "desc" }, take: 8, select: { id: true, name: true, slug: true, soldCount: true, stock: true, price: true } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, orderNumber: true, email: true, total: true, status: true, paymentStatus: true, createdAt: true } }),
  ]);

  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    return { key: d.toISOString().slice(0, 10), label: formatDate(d), total: 0 };
  });
  const byDay = new Map(days.map((d) => [d.key, d]));
  for (const order of paidOrders) {
    const key = order.createdAt.toISOString().slice(0, 10);
    const day = byDay.get(key);
    if (day) day.total += Number(order.total);
  }
  const max = Math.max(1, ...days.map((d) => d.total));

  const stats = [
    { label: "Paid revenue", value: formatINR(revenue._sum.total ?? 0), icon: IndianRupee },
    { label: "Orders", value: String(orderCount), icon: ShoppingBag },
    { label: "Customers", value: String(customerCount), icon: Users },
    { label: "Active products", value: String(productCount), icon: Package },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader eyebrow="Insights" title="Analytics" description="Revenue, order flow and catalog performance." />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-lg border border-line bg-white/70 p-4">
            <div className="flex items-center justify-between">
              <p className="text-[9px] uppercase tracking-[0.16em] text-muted-foreground">{s.label}</p>
              <s.icon className="size-4 text-clay" aria-hidden />
            </div>
            <p className="mt-3 font-serif text-[28px] font-light text-ink">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <AdminSection title="Paid revenue · last 30 days" description={`Peak day ${formatINR(max)}`}>
          <div className="flex h-52 items-end gap-1 px-4 py-4" role="img" aria-label="Daily paid revenue for the last 30 days">
            {days.map((d) => (
              <div key={d.key} className="group relative flex-1" title={`${d.label}: ${formatINR(d.total)}`}>
                <div className="w-full rounded-t-sm bg-forest/70 transition-colors group-hover:bg-clay" style={{ height: `${Math.max(2, (d.total / max) * 100)}%` }} />
              </div>
            ))}
          </div>
        </AdminSection>

        <AdminSection title="Orders by status">
          <div className="space-y-3 p-4">
            {byStatus.length === 0 ? <p className="text-[12px] text-muted-foreground">No orders yet.</p> : byStatus.map((row) => (
              <div key={row.status} className="flex items-center justify-between gap-3">
                <StatusBadge value={row.status} />
                <div className="flex flex-1 items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sand">
                    <div className="h-full rounded-full bg-forest/60" style={{ width: `${(row._count._all / Math.max(1, orderCount)) * 100}%` }} />
                  </div>
                  <span className="w-8 text-right text-[11px] text-muted-foreground">{row._count._all}</span>
                </div>
              </div>
            ))}
          </div>
        </AdminSection>
      </div>

      <AdminSection title="Top products" description="By units sold.">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Product</TableHead><TableHead>Price</TableHead><TableHead>Sold</TableHead><TableHead>Stock</TableHead></TableRow></TableHeader>
            <TableBody>
              {topProducts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell><Link href={`/admin/products/${p.id}`} className="text-[12.5px] text-ink hover:text-clay">{p.name}</Link></TableCell>
                  <TableCell className="text-[12px]">{formatINR(p.price)}</TableCell>
                  <TableCell className="text-[12px]">{p.soldCount}</TableCell>
                  <TableCell className="text-[12px]">{p.stock}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </AdminSection>

      <AdminSection title="Recent orders" action={<Link href="/admin/orders" className="text-[10px] uppercase tracking-[0.14em] text-clay hover:text-ink">View all</Link>}>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Customer</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
            <TableBody>
              {recent.map((o) => (
                <TableRow key={o.id}>
                  <TableCell><Link href={`/admin/orders/${o.id}`} className="text-[12px] font-medium text-ink hover:text-clay">{o.orderNumber}</Link></TableCell>
                  <TableCell className="text-[12px] text-muted-foreground">{o.email}</TableCell>
                  <TableCell className="text-[12px]">{formatINR(o.total)}</TableCell>
                  <TableCell><StatusBadge value={o.status} /></TableCell>
                  <TableCell className="text-[11px] text-muted-foreground">{formatDate(o.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </AdminSection>
    </div>
  );
}
