import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Star } from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDate, formatDateTime, formatINR } from "@/lib/format";
import { AdminNotice } from "@/components/admin/notice";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSection } from "@/components/admin/admin-section";
import { ProductThumb } from "@/components/admin/product-thumb";
import { StatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  CheckboxField,
  FormField,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/admin/form-field";
import { Input } from "@/components/ui/input";
import { firstParam } from "../../_lib/params";
import {
  toggleProductActiveAction,
  toggleProductFeaturedAction,
  updateProductAction,
} from "../../actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Edit product",
  description: "Edit catalog details, pricing and visibility.",
};

type ProductEditPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string | string[]; error?: string | string[] }>;
};

export default async function AdminProductEditPage({
  params,
  searchParams,
}: ProductEditPageProps) {
  const { id } = await params;
  const notices = await searchParams;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!product) notFound();

  return (
    <div className="space-y-5 lg:space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-clay"
        >
          <ArrowLeft className="size-3" aria-hidden />
          All products
        </Link>
      </div>

      <AdminPageHeader
        eyebrow="Product"
        title={product.name}
        description={`${product.sku} · ${product.category.name} · ${formatINR(product.price)}`}
      >
        <form action={toggleProductActiveAction}>
          <input type="hidden" name="id" value={product.id} />
          <SubmitButton
            variant="outline"
            size="sm"
            pendingText="Updating…"
            className="border-line bg-white text-[10px] uppercase tracking-[0.12em]"
          >
            {product.isActive ? "Deactivate" : "Activate"}
          </SubmitButton>
        </form>
        <form action={toggleProductFeaturedAction}>
          <input type="hidden" name="id" value={product.id} />
          <SubmitButton
            variant="outline"
            size="sm"
            pendingText="Updating…"
            className="border-line bg-white text-[10px] uppercase tracking-[0.12em]"
          >
            {product.isFeatured ? "Unfeature" : "Feature"}
          </SubmitButton>
        </form>
        <Link
          href={`/products/${product.slug}`}
          className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-[10px] uppercase tracking-[0.12em] text-ink/65 transition-colors hover:text-clay"
        >
          View store
          <ArrowUpRight className="size-3" aria-hidden />
        </Link>
      </AdminPageHeader>

      <AdminNotice
        saved={firstParam(notices.saved)}
        error={firstParam(notices.error)}
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge
          value={product.isActive ? "ACTIVE" : "INACTIVE"}
          label={product.isActive ? "Active" : "Inactive"}
        />
        {product.isFeatured ? <StatusBadge value="ACTIVE" label="Featured" /> : null}
        <span
          className={
            product.stock === 0
              ? "inline-flex rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[8.5px] font-medium uppercase tracking-[0.12em] text-rose-800"
              : product.stock <= product.lowStockThreshold
                ? "inline-flex rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[8.5px] font-medium uppercase tracking-[0.12em] text-amber-800"
                : "inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[8.5px] font-medium uppercase tracking-[0.12em] text-emerald-800"
          }
        >
          {product.stock === 0 ? "Out of stock" : `${product.stock} in stock`}
        </span>
      </div>

      <form
        action={updateProductAction}
        className="grid gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)] xl:items-start"
      >
        <input type="hidden" name="id" value={product.id} />

        <div className="space-y-4">
          <AdminSection
            title="Catalog details"
            description="The copy and numbers shown on the product page."
            bodyClassName="space-y-4 p-4 sm:p-5"
          >
            <FormField label="Product name" htmlFor="name">
              <Input
                id="name"
                name="name"
                required
                defaultValue={product.name}
                className={inputClass}
              />
            </FormField>

            <FormField
              label="Description"
              htmlFor="description"
              hint="Full product description. Line breaks are preserved."
            >
              <textarea
                id="description"
                name="description"
                required
                rows={7}
                defaultValue={product.description}
                className={textareaClass}
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Price (INR)" htmlFor="price">
                <Input
                  id="price"
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  defaultValue={product.price.toString()}
                  className={inputClass}
                />
              </FormField>
              <FormField
                label="Compare-at price"
                htmlFor="compareAtPrice"
                hint="Optional. Shown struck through."
              >
                <Input
                  id="compareAtPrice"
                  name="compareAtPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={product.compareAtPrice?.toString() ?? ""}
                  className={inputClass}
                />
              </FormField>
              <FormField label="Stock on hand" htmlFor="stock">
                <Input
                  id="stock"
                  name="stock"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={product.stock}
                  className={inputClass}
                />
              </FormField>
              <FormField
                label="Low-stock threshold"
                htmlFor="lowStockThreshold"
                hint="Flag the product at or below this level."
              >
                <Input
                  id="lowStockThreshold"
                  name="lowStockThreshold"
                  type="number"
                  min="0"
                  step="1"
                  required
                  defaultValue={product.lowStockThreshold}
                  className={inputClass}
                />
              </FormField>
            </div>

            <FormField label="Category" htmlFor="categoryId">
              <select
                id="categoryId"
                name="categoryId"
                required
                defaultValue={product.categoryId}
                className={selectClass}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>
          </AdminSection>

          <AdminSection
            title="Search appearance"
            description="Optional overrides for the storefront title and meta description."
            bodyClassName="space-y-4 p-4 sm:p-5"
          >
            <FormField label="SEO title" htmlFor="seoTitle">
              <Input
                id="seoTitle"
                name="seoTitle"
                maxLength={120}
                defaultValue={product.seoTitle ?? ""}
                placeholder={product.name}
                className={inputClass}
              />
            </FormField>
            <FormField
              label="SEO description"
              htmlFor="seoDesc"
              hint="Aim for 150–160 characters."
            >
              <textarea
                id="seoDesc"
                name="seoDesc"
                rows={3}
                maxLength={320}
                defaultValue={product.seoDesc ?? ""}
                className={textareaClass}
              />
            </FormField>
          </AdminSection>
        </div>

        <div className="space-y-4">
          <AdminSection
            title="Publishing"
            description="Changes apply when you save."
            bodyClassName="space-y-3 p-4 sm:p-5"
          >
            <CheckboxField
              id="isActive"
              name="isActive"
              label="Active"
              hint="Visible and purchasable in the storefront."
              defaultChecked={product.isActive}
            />
            <CheckboxField
              id="isFeatured"
              name="isFeatured"
              label="Featured"
              hint="Eligible for featured rails and the homepage."
              defaultChecked={product.isFeatured}
            />
            <SubmitButton
              size="lg"
              pendingText="Saving…"
              className="mt-1 w-full bg-forest text-[10px] uppercase tracking-[0.16em] text-cream hover:bg-forest/90"
            >
              Save changes
            </SubmitButton>
            <p className="text-[10px] leading-snug text-muted-foreground">
              Stock changes made here are recorded as inventory adjustments.
            </p>
          </AdminSection>

          <AdminSection
            title="At a glance"
            description={`${product.images.length} image${product.images.length === 1 ? "" : "s"} on file.`}
            bodyClassName="space-y-4 p-4 sm:p-5"
          >
            {product.images.length ? (
              <div className="flex flex-wrap gap-2">
                {product.images.slice(0, 4).map((image) => (
                  <ProductThumb
                    key={image.id}
                    url={image.url}
                    alt={image.altText}
                    className="size-14"
                  />
                ))}
                {product.images.length > 4 ? (
                  <span className="flex size-14 items-center justify-center rounded-md border border-line bg-cream text-[10px] text-muted-foreground">
                    +{product.images.length - 4}
                  </span>
                ) : null}
              </div>
            ) : (
              <p className="text-[11.5px] text-muted-foreground">
                No images uploaded yet.
              </p>
            )}

            <dl className="space-y-2 border-t border-line pt-3 text-[11px]">
              {[
                { label: "SKU", value: product.sku },
                { label: "Slug", value: product.slug },
                { label: "Sold", value: product.soldCount.toLocaleString("en-IN") },
                {
                  label: "Rating",
                  value: `${Number(product.rating).toFixed(1)} (${product.reviewCount})`,
                },
                { label: "Created", value: formatDate(product.createdAt) },
                { label: "Updated", value: formatDateTime(product.updatedAt) },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-start justify-between gap-3"
                >
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="max-w-[60%] break-all text-right text-ink/80">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex items-center gap-1.5 rounded-md bg-sand/70 px-3 py-2 text-[10px] text-muted-foreground">
              <Star className="size-3 text-clay" aria-hidden />
              Review scores update from approved reviews.
            </div>
          </AdminSection>
        </div>
      </form>
    </div>
  );
}
