import type { Metadata } from "next";
import Link from "next/link";
import { OrderStatus, type Prisma } from "@prisma/client";
import { ArrowUpRight, ShoppingBag } from "lucide-react";
import { cn } from "cn";
import { prisma } from "@/lib/db";
import { formatDateTime, formatINR, initials } from "@/lib/format";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/pagination";
import { AdminSection } from "@/components/admin/admin-section";
import { StatusBadge } from "@/components/admin/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { firstParam, parsePageParam } from "../_lib/params";

export const instant = false;

export const metadata: Metadata = {
  title: "Orders",
  description: "Review, fulfil and update Babycon orders.",
};

const PAGE_SIZE = 20;
const STATUS_VALUES = Object.values(OrderStatus);

function statusLabel(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^\w/, (character) => character.toUpperCase());
}

type OrdersPageProps = {
  searchParams: Promise<{
    status?: string | string[];
    page?: string | string[];
  }>;
};

export default async function AdminOrdersPage({ searchParams }: OrdersPageProps) {
  const params = await searchParams;
  const requestedStatus = firstParam(params.status)?.toUpperCase();
  const status =
    requestedStatus && STATUS_VALUES.includes(requestedStatus as OrderStatus)
      ? (requestedStatus as OrderStatus)
      : undefined;
  const requestedPage = parsePageParam(params.page);

  const where: Prisma.OrderWhereInput = status ? { status } : {};

  const [total, allTotal, statusGroups, orders] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.count(),
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (requestedPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        user: { select: { name: true } },
        _count: { select: { items: true } },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);

  const pageOrders =
    page === requestedPage
      ? orders
      : await prisma.order.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
          include: {
            user: { select: { name: true } },
            _count: { select: { items: true } },
          },
        });

  const statusCounts = new Map(
    statusGroups.map((group) => [group.status, group._count._all])
  );

  return (
    <div className="space-y-5 lg:space-y-6">
      <AdminPageHeader
        eyebrow="Commerce"
        title="Orders"
        description="Every order, from the first confirmation to delivery. Filter by status, then open an order to update payment, tracking and notes."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-ink/60">
          <ShoppingBag className="size-3 text-clay" aria-hidden />
          {allTotal.toLocaleString("en-IN")} orders
        </span>
      </AdminPageHeader>

      <div className="flex flex-wrap gap-1.5">
        <Link
          href="/admin/orders"
          aria-current={!status ? "page" : undefined}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] uppercase tracking-[0.12em] transition-colors",
            !status
              ? "border-forest bg-forest text-cream"
              : "border-line bg-white text-ink/60 hover:border-clay/40 hover:text-clay"
          )}
        >
          All
          <span className={cn("tabular-nums", !status ? "text-cream/60" : "text-muted-foreground/70")}>
            {allTotal}
          </span>
        </Link>
        {STATUS_VALUES.map((value) => {
          const active = status === value;
          return (
            <Link
              key={value}
              href={`/admin/orders?status=${value}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] uppercase tracking-[0.12em] transition-colors",
                active
                  ? "border-forest bg-forest text-cream"
                  : "border-line bg-white text-ink/60 hover:border-clay/40 hover:text-clay"
              )}
            >
              {statusLabel(value)}
              <span
                className={cn(
                  "tabular-nums",
                  active ? "text-cream/60" : "text-muted-foreground/70"
                )}
              >
                {statusCounts.get(value) ?? 0}
              </span>
            </Link>
          );
        })}
      </div>

      <AdminSection
        title={status ? `${statusLabel(status)} orders` : "All orders"}
        description={
          status
            ? `${total} order${total === 1 ? "" : "s"} in this status.`
            : "Newest orders first."
        }
      >
        {pageOrders.length === 0 ? (
          <AdminEmptyState
            icon={ShoppingBag}
            title={status ? "No orders in this status" : "No orders yet"}
            description={
              status
                ? "Try another status filter to see the rest of the order book."
                : "Orders will appear here as customers check out."
            }
          />
        ) : (
          <>
            <Table className="min-w-[860px]">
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
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Payment
                  </TableHead>
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Status
                  </TableHead>
                  <TableHead className="pr-4 text-right text-[9px] uppercase tracking-[0.14em] sm:pr-5">
                    View
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="pl-4 sm:pl-5">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="text-[12px] font-medium text-ink transition-colors hover:text-clay"
                      >
                        {order.orderNumber}
                      </Link>
                      <p className="mt-0.5 text-[10px] text-muted-foreground">
                        {order._count.items} line item
                        {order._count.items === 1 ? "" : "s"} ·{" "}
                        {order.paymentMethod?.toLowerCase() ?? "—"}
                      </p>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-sand text-[9px] font-medium text-ink/70">
                          {initials(order.user?.name ?? order.email)}
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-[170px] truncate text-[11.5px] text-ink">
                            {order.user?.name ?? "Guest"}
                          </p>
                          <p className="max-w-[170px] truncate text-[10px] text-muted-foreground">
                            {order.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-[11px] text-muted-foreground">
                      {formatDateTime(order.createdAt)}
                    </TableCell>
                    <TableCell className="text-[12px] font-medium text-ink">
                      {formatINR(order.total)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={order.paymentStatus} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge value={order.status} />
                    </TableCell>
                    <TableCell className="pr-4 text-right sm:pr-5">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-clay transition-colors hover:text-ink"
                      >
                        Open
                        <ArrowUpRight className="size-3" aria-hidden />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <AdminPagination
              basePath="/admin/orders"
              page={page}
              totalPages={totalPages}
              params={{ status }}
              totalItems={total}
              pageSize={PAGE_SIZE}
            />
          </>
        )}
      </AdminSection>
    </div>
  );
}
