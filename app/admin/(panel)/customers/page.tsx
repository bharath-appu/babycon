import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Search, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDate, formatINR, initials } from "@/lib/format";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/pagination";
import { AdminSection } from "@/components/admin/admin-section";
import { StatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/submit-button";
import { Input } from "@/components/ui/input";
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
  title: "Customers",
  description: "The people shopping with Babycon.",
};

const PAGE_SIZE = 30;

type CustomersPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    page?: string | string[];
  }>;
};

export default async function AdminCustomersPage({
  searchParams,
}: CustomersPageProps) {
  const params = await searchParams;
  const query = firstParam(params.q)?.trim() ?? "";
  const requestedPage = parsePageParam(params.page);

  const where: Prisma.UserWhereInput = query
    ? {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { email: { contains: query, mode: "insensitive" } },
        ],
      }
    : {};

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (requestedPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        _count: { select: { orders: true } },
        orders: {
          where: { paymentStatus: "PAID" },
          select: { total: true },
        },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);

  const pageUsers =
    page === requestedPage
      ? users
      : await prisma.user.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (page - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            createdAt: true,
            _count: { select: { orders: true } },
            orders: {
              where: { paymentStatus: "PAID" },
              select: { total: true },
            },
          },
        });

  return (
    <div className="space-y-5 lg:space-y-6">
      <AdminPageHeader
        eyebrow="People"
        title="Customers"
        description="A read-only view of everyone with a Babycon account, including order counts and lifetime paid spend."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-ink/60">
          <Users className="size-3 text-clay" aria-hidden />
          {total.toLocaleString("en-IN")} accounts
        </span>
      </AdminPageHeader>

      <form
        method="get"
        role="search"
        className="flex flex-col gap-2 rounded-lg border border-line bg-white/70 p-3 sm:flex-row sm:items-center"
      >
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search by name or email…"
            aria-label="Search customers"
            className="h-9 rounded-md border-line bg-white pl-9 text-[12.5px]"
          />
        </div>
        <div className="flex items-center gap-2">
          <SubmitButton
            variant="outline"
            size="lg"
            pendingText="Searching…"
            className="h-9 border-line bg-white px-4 text-[10px] uppercase tracking-[0.14em]"
          >
            Search
          </SubmitButton>
          {query ? (
            <Link
              href="/admin/customers"
              className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-clay"
            >
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      <AdminSection
        title={query ? `Results for “${query}”` : "All accounts"}
        description={
          query
            ? `${total} matching account${total === 1 ? "" : "s"}.`
            : "Newest accounts first. Spend counts paid orders only."
        }
      >
        {pageUsers.length === 0 ? (
          <AdminEmptyState
            icon={Users}
            title={query ? "No accounts match that search" : "No customers yet"}
            description={
              query
                ? "Try another name or email, or clear the search to see everyone."
                : "Accounts appear here when customers sign up or place an order."
            }
          />
        ) : (
          <>
            <Table className="min-w-[760px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4 text-[9px] uppercase tracking-[0.14em] sm:pl-5">
                    Customer
                  </TableHead>
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Role
                  </TableHead>
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Orders
                  </TableHead>
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Total spent
                  </TableHead>
                  <TableHead className="pr-4 text-[9px] uppercase tracking-[0.14em] sm:pr-5">
                    Joined
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageUsers.map((user) => {
                  const totalSpent = user.orders.reduce(
                    (sum, order) => sum + Number(order.total),
                    0
                  );

                  return (
                    <TableRow key={user.id}>
                      <TableCell className="pl-4 sm:pl-5">
                        <div className="flex items-center gap-3">
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sand text-[10px] font-medium text-ink/70">
                            {initials(user.name ?? user.email)}
                          </span>
                          <div className="min-w-0">
                            <p className="max-w-[240px] truncate text-[12px] font-medium text-ink">
                              {user.name ?? "Unnamed customer"}
                            </p>
                            <p className="max-w-[240px] truncate text-[10px] text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge value={user.role} />
                      </TableCell>
                      <TableCell className="text-[11.5px] text-ink/80">
                        {user._count.orders.toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="text-[11.5px] font-medium text-ink">
                        {formatINR(totalSpent)}
                      </TableCell>
                      <TableCell className="pr-4 text-[11px] text-muted-foreground sm:pr-5">
                        {formatDate(user.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <AdminPagination
              basePath="/admin/customers"
              page={page}
              totalPages={totalPages}
              params={{ q: query || undefined }}
              totalItems={total}
              pageSize={PAGE_SIZE}
            />
          </>
        )}
      </AdminSection>

      <p className="text-[10px] text-muted-foreground">
        Showing {pageUsers.length} of {total} accounts. Customer records are
        read-only in this build.
      </p>
    </div>
  );
}
