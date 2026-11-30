import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ArrowUpRight, Package, Search } from "lucide-react";
import { cn } from "cn";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/format";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminPagination } from "@/components/admin/pagination";
import { AdminSection } from "@/components/admin/admin-section";
import { ProductThumb } from "@/components/admin/product-thumb";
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
import {
  toggleProductActiveAction,
  toggleProductFeaturedAction,
} from "../actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Products",
  description: "Search, review and publish the Babycon catalog.",
};

const PAGE_SIZE = 20;

type ProductsPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    page?: string | string[];
  }>;
};

export default async function AdminProductsPage({
  searchParams,
}: ProductsPageProps) {
  const params = await searchParams;
  const query = firstParam(params.q)?.trim() ?? "";
  const requestedPage = parsePageParam(params.page);

  const where: Prisma.ProductWhereInput = query
    ? {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { sku: { contains: query, mode: "insensitive" } },
        ],
      }
    : {};

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (requestedPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        category: { select: { name: true } },
        images: {
          take: 1,
          orderBy: { sortOrder: "asc" },
          select: { url: true, altText: true },
        },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);

  const pageProducts =
    page === requestedPage
      ? products
      : await prisma.product.findMany({
          where,
          orderBy: { updatedAt: "desc" },
          skip: (page - 1) * PAGE_SIZE,
          take: PAGE_SIZE,
          include: {
            category: { select: { name: true } },
            images: {
              take: 1,
              orderBy: { sortOrder: "asc" },
              select: { url: true, altText: true },
            },
          },
        });

  return (
    <div className="space-y-5 lg:space-y-6">
      <AdminPageHeader
        eyebrow="Catalog"
        title="Products"
        description="Every piece in the studio â€” search by name or SKU, then open a product to edit its details, pricing and visibility."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 text-[9px] uppercase tracking-[0.14em] text-ink/60">
          <Package className="size-3 text-clay" aria-hidden />
          {total.toLocaleString("en-IN")} products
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
            placeholder="Search by product name or SKUâ€¦"
            aria-label="Search products"
            className="h-9 rounded-md border-line bg-white pl-9 text-[12.5px]"
          />
        </div>
        <div className="flex items-center gap-2">
          <SubmitButton
            variant="outline"
            size="lg"
            pendingText="Searchingâ€¦"
            className="h-9 border-line bg-white px-4 text-[10px] uppercase tracking-[0.14em]"
          >
            Search
          </SubmitButton>
          {query ? (
            <Link
              href="/admin/products"
              className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-clay"
            >
              Clear
            </Link>
          ) : null}
        </div>
      </form>

      <AdminSection
        title={query ? `Results for â€œ${query}â€` : "All products"}
        description={
          query
            ? `${total} matching product${total === 1 ? "" : "s"}.`
            : "Newest edits first. Toggle visibility without leaving the list."
        }
      >
        {pageProducts.length === 0 ? (
          <AdminEmptyState
            icon={Package}
            title={query ? "No products match that search" : "No products yet"}
            description={
              query
                ? "Try a different name or SKU, or clear the search to see the full catalog."
                : "Products will appear here once they are added to the catalog."
            }
          />
        ) : (
          <>
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4 text-[9px] uppercase tracking-[0.14em] sm:pl-5">
                    Product
                  </TableHead>
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Category
                  </TableHead>
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Price
                  </TableHead>
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Stock
                  </TableHead>
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Visibility
                  </TableHead>
                  <TableHead className="pr-4 text-right text-[9px] uppercase tracking-[0.14em] sm:pr-5">
                    Edit
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageProducts.map((product) => {
                  const image = product.images[0];
                  const low =
                    product.stock > 0 && product.stock <= product.lowStockThreshold;

                  return (
                    <TableRow key={product.id}>
                      <TableCell className="pl-4 sm:pl-5">
                        <div className="flex items-center gap-3">
                          <ProductThumb
                            url={image?.url}
                            alt={image?.altText ?? product.name}
                            className="size-11"
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/admin/products/${product.id}`}
                              className="block max-w-[260px] truncate text-[12px] font-medium text-ink transition-colors hover:text-clay"
                            >
                              {product.name}
                            </Link>
                            <p className="mt-0.5 text-[10px] text-muted-foreground">
                              {product.sku}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-[11px] text-muted-foreground">
                        {product.category.name}
                      </TableCell>
                      <TableCell>
                        <p className="text-[12px] font-medium text-ink">
                          {formatINR(product.price)}
                        </p>
                        {product.compareAtPrice ? (
                          <p className="mt-0.5 text-[10px] text-muted-foreground line-through">
                            {formatINR(product.compareAtPrice)}
                          </p>
                        ) : null}
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2 py-0.5 text-[8.5px] font-medium uppercase tracking-[0.12em]",
                            product.stock === 0
                              ? "border-rose-200 bg-rose-50 text-rose-800"
                              : low
                                ? "border-amber-200 bg-amber-50 text-amber-800"
                                : "border-emerald-200 bg-emerald-50 text-emerald-800"
                          )}
                        >
                          {product.stock === 0
                            ? "Out of stock"
                            : `${product.stock} in stock`}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <form action={toggleProductActiveAction}>
                            <input
                              type="hidden"
                              name="id"
                              value={product.id}
                            />
                            <button
                              type="submit"
                              aria-pressed={product.isActive}
                              title={
                                product.isActive
                                  ? "Deactivate product"
                                  : "Activate product"
                              }
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[8.5px] font-medium uppercase tracking-[0.12em] transition-colors",
                                product.isActive
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                                  : "border-line bg-sand text-muted-foreground hover:text-ink"
                              )}
                            >
                              <span
                                className={cn(
                                  "size-1.5 rounded-full",
                                  product.isActive
                                    ? "bg-emerald-600"
                                    : "bg-muted-foreground/40"
                                )}
                                aria-hidden
                              />
                              {product.isActive ? "Active" : "Inactive"}
                            </button>
                          </form>

                          <form action={toggleProductFeaturedAction}>
                            <input
                              type="hidden"
                              name="id"
                              value={product.id}
                            />
                            <button
                              type="submit"
                              aria-pressed={product.isFeatured}
                              title={
                                product.isFeatured
                                  ? "Remove from featured"
                                  : "Mark as featured"
                              }
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[8.5px] font-medium uppercase tracking-[0.12em] transition-colors",
                                product.isFeatured
                                  ? "border-clay/25 bg-clay/10 text-clay hover:bg-clay/15"
                                  : "border-line bg-sand text-muted-foreground hover:text-ink"
                              )}
                            >
                              <span
                                className={cn(
                                  "size-1.5 rounded-full",
                                  product.isFeatured
                                    ? "bg-clay"
                                    : "bg-muted-foreground/40"
                                )}
                                aria-hidden
                              />
                              Featured
                            </button>
                          </form>
                        </div>
                      </TableCell>
                      <TableCell className="pr-4 text-right sm:pr-5">
                        <Link
                          href={`/admin/products/${product.id}`}
                          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-clay transition-colors hover:text-ink"
                        >
                          Edit
                          <ArrowUpRight className="size-3" aria-hidden />
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            <AdminPagination
              basePath="/admin/products"
              page={page}
              totalPages={totalPages}
              params={{ q: query || undefined }}
              totalItems={total}
              pageSize={PAGE_SIZE}
            />
          </>
        )}
      </AdminSection>

      <div className="flex flex-col gap-1 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>
          Showing {pageProducts.length} of {total} products.
        </span>
        <span className="uppercase tracking-[0.14em]">
          Prices in INR Â· Asia/Kolkata
        </span>
      </div>
    </div>
  );
}
