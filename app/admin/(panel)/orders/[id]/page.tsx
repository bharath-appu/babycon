import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderStatus, PaymentStatus } from "@prisma/client";
import {
  ArrowLeft,
  CreditCard,
  Mail,
  MapPin,
  Package,
  Phone,
  Truck,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { formatDateTime, formatINR, formatINRPrecise } from "@/lib/format";
import { AddressBlock } from "@/components/admin/address-block";
import { AdminNotice } from "@/components/admin/notice";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSection } from "@/components/admin/admin-section";
import { ProductThumb } from "@/components/admin/product-thumb";
import { StatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/submit-button";
import {
  FormField,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/admin/form-field";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { firstParam } from "../../_lib/params";
import {
  updateOrderNotesAction,
  updateOrderStatusAction,
  updateOrderTrackingAction,
  updatePaymentStatusAction,
} from "../../actions";

export const instant = false;

export const metadata: Metadata = {
  title: "Order detail",
  description: "Review and update a Babycon order.",
};

function statusLabel(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/^\w/, (character) => character.toUpperCase());
}

type OrderDetailPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string | string[]; error?: string | string[] }>;
};

export default async function AdminOrderDetailPage({
  params,
  searchParams,
}: OrderDetailPageProps) {
  const { id } = await params;
  const notices = await searchParams;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      items: { orderBy: { name: "asc" } },
      events: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!order) notFound();

  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const customerName = order.user?.name ?? "Guest";

  return (
    <div className="space-y-5 lg:space-y-6">
      <div>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-clay"
        >
          <ArrowLeft className="size-3" aria-hidden />
          All orders
        </Link>
      </div>

      <AdminPageHeader
        eyebrow="Order"
        title={order.orderNumber}
        description={`Placed ${formatDateTime(order.createdAt)} by ${customerName} · ${order.email}`}
      >
        <StatusBadge value={order.status} />
        <StatusBadge value={order.paymentStatus} />
        <a
          href={`mailto:${order.email}`}
          className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-[10px] uppercase tracking-[0.12em] text-ink/65 transition-colors hover:text-clay"
        >
          <Mail className="size-3" aria-hidden />
          Email
        </a>
      </AdminPageHeader>

      <AdminNotice
        saved={firstParam(notices.saved)}
        error={firstParam(notices.error)}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Order total", value: formatINR(order.total) },
          { label: "Items", value: String(itemCount) },
          { label: "Payment", value: statusLabel(order.paymentStatus) },
          { label: "Method", value: order.paymentMethod ?? "—" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-line bg-white/70 px-3.5 py-3"
          >
            <p className="text-[8.5px] uppercase tracking-[0.14em] text-muted-foreground">
              {stat.label}
            </p>
            <p className="mt-1.5 truncate font-serif text-[21px] font-light leading-none text-ink">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,0.9fr)] xl:items-start">
        <div className="space-y-4">
          <AdminSection
            title="Items"
            description={`${itemCount} piece${itemCount === 1 ? "" : "s"} in this order.`}
          >
            <Table className="min-w-[600px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-4 text-[9px] uppercase tracking-[0.14em] sm:pl-5">
                    Product
                  </TableHead>
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Qty
                  </TableHead>
                  <TableHead className="text-[9px] uppercase tracking-[0.14em]">
                    Price
                  </TableHead>
                  <TableHead className="pr-4 text-right text-[9px] uppercase tracking-[0.14em] sm:pr-5">
                    Line total
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="pl-4 sm:pl-5">
                      <div className="flex items-center gap-3">
                        <ProductThumb
                          url={item.image}
                          alt={item.name}
                          className="size-10"
                        />
                        <div className="min-w-0">
                          <p className="max-w-[260px] truncate text-[11.5px] text-ink">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-[10px] text-muted-foreground">
                            {item.sku}
                            {item.size ? ` · ${item.size}` : ""}
                            {item.color ? ` · ${item.color}` : ""}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-[11.5px] text-ink/80">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-[11.5px] text-muted-foreground">
                      {formatINRPrecise(item.price)}
                    </TableCell>
                    <TableCell className="pr-4 text-right text-[11.5px] font-medium text-ink sm:pr-5">
                      {formatINRPrecise(Number(item.price) * item.quantity)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </AdminSection>

          <AdminSection
            title="Totals"
            bodyClassName="p-4 sm:p-5"
          >
            <dl className="space-y-2 text-[11.5px]">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="text-ink">{formatINR(order.subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd className="text-ink">{formatINR(order.shipping)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted-foreground">Tax</dt>
                <dd className="text-ink">{formatINR(order.tax)}</dd>
              </div>
              {Number(order.discount) > 0 ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted-foreground">
                    Discount
                    {order.couponCode ? (
                      <span className="ml-1.5 text-[9px] uppercase tracking-[0.1em] text-clay">
                        {order.couponCode}
                      </span>
                    ) : null}
                  </dt>
                  <dd className="text-clay">−{formatINR(order.discount)}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-4 border-t border-line pt-2.5">
                <dt className="text-[10px] uppercase tracking-[0.14em] text-ink/70">
                  Total
                </dt>
                <dd className="font-serif text-[22px] font-light text-ink">
                  {formatINR(order.total)}
                </dd>
              </div>
            </dl>
          </AdminSection>

          <AdminSection
            title="Timeline"
            description="Every status change and payment note, in order."
            bodyClassName="p-4 sm:p-5"
          >
            {order.events.length === 0 ? (
              <p className="text-[11.5px] text-muted-foreground">
                No timeline events yet.
              </p>
            ) : (
              <ol className="space-y-4">
                {order.events.map((event, index) => (
                  <li key={event.id} className="relative pl-6">
                    {index < order.events.length - 1 ? (
                      <span
                        className="absolute left-[5px] top-3 h-[calc(100%+0.5rem)] w-px bg-line"
                        aria-hidden
                      />
                    ) : null}
                    <span
                      className="absolute left-0 top-1 size-2.5 rounded-full border-2 border-cream bg-clay"
                      aria-hidden
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge value={event.status} />
                      <span className="text-[10px] text-muted-foreground">
                        {formatDateTime(event.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-ink/80">
                      {event.message}
                    </p>
                    {event.createdBy ? (
                      <p className="mt-0.5 text-[9.5px] text-muted-foreground">
                        by {event.createdBy}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ol>
            )}
          </AdminSection>

          <AdminSection
            title="Addresses"
            bodyClassName="grid gap-4 p-4 sm:grid-cols-2 sm:p-5"
          >
            <div>
              <p className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                <MapPin className="size-3 text-clay" aria-hidden />
                Shipping
              </p>
              <div className="mt-2">
                <AddressBlock address={order.shippingAddress} />
              </div>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                <MapPin className="size-3 text-clay" aria-hidden />
                Billing
              </p>
              <div className="mt-2">
                <AddressBlock address={order.billingAddress} />
              </div>
            </div>
          </AdminSection>
        </div>

        <div className="space-y-4">
          <AdminSection
            title="Customer"
            bodyClassName="space-y-3 p-4 sm:p-5"
          >
            <div>
              <p className="font-serif text-[20px] font-light text-ink">
                {customerName}
              </p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">
                {order.user ? "Registered customer" : "Guest checkout"}
              </p>
            </div>
            <div className="space-y-2 border-t border-line pt-3 text-[11px]">
              <a
                href={`mailto:${order.email}`}
                className="flex items-center gap-2 text-ink/75 transition-colors hover:text-clay"
              >
                <Mail className="size-3.5 text-clay" aria-hidden />
                <span className="truncate">{order.email}</span>
              </a>
              <a
                href={`tel:${order.phone}`}
                className="flex items-center gap-2 text-ink/75 transition-colors hover:text-clay"
              >
                <Phone className="size-3.5 text-clay" aria-hidden />
                {order.phone}
              </a>
            </div>
            {order.user?.phone && order.user.phone !== order.phone ? (
              <p className="text-[10px] text-muted-foreground">
                Account phone: {order.user.phone}
              </p>
            ) : null}
          </AdminSection>

          <AdminSection
            title="Update status"
            description="Adds an event to the timeline."
            bodyClassName="space-y-3 p-4 sm:p-5"
          >
            <form action={updateOrderStatusAction} className="space-y-3">
              <input type="hidden" name="id" value={order.id} />
              <FormField label="Order status" htmlFor="order-status">
                <select
                  id="order-status"
                  name="status"
                  defaultValue={order.status}
                  className={selectClass}
                >
                  {Object.values(OrderStatus).map((value) => (
                    <option key={value} value={value}>
                      {statusLabel(value)}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField
                label="Timeline note"
                htmlFor="order-status-message"
                hint="Optional. Leave blank for an automatic message."
              >
                <Input
                  id="order-status-message"
                  name="message"
                  placeholder="e.g. Handed to Delhivery"
                  className={inputClass}
                />
              </FormField>
              <SubmitButton
                size="lg"
                pendingText="Updating…"
                className="w-full bg-forest text-[10px] uppercase tracking-[0.14em] text-cream hover:bg-forest/90"
              >
                Save status
              </SubmitButton>
            </form>
          </AdminSection>

          <AdminSection
            title="Payment"
            description={`${statusLabel(order.paymentStatus)} · ${order.paymentMethod ?? "No method"}`}
            bodyClassName="space-y-3 p-4 sm:p-5"
          >
            <form action={updatePaymentStatusAction} className="space-y-3">
              <input type="hidden" name="id" value={order.id} />
              <FormField label="Payment status" htmlFor="payment-status">
                <select
                  id="payment-status"
                  name="paymentStatus"
                  defaultValue={order.paymentStatus}
                  className={selectClass}
                >
                  {Object.values(PaymentStatus).map((value) => (
                    <option key={value} value={value}>
                      {statusLabel(value)}
                    </option>
                  ))}
                </select>
              </FormField>
              <SubmitButton
                size="lg"
                variant="outline"
                pendingText="Updating…"
                className="w-full border-line bg-white text-[10px] uppercase tracking-[0.14em]"
              >
                Save payment
              </SubmitButton>
            </form>
            <div className="space-y-1 border-t border-line pt-3 text-[9.5px] text-muted-foreground">
              <p className="flex items-center gap-1.5">
                <CreditCard className="size-3 text-clay" aria-hidden />
                Razorpay order: {order.razorpayOrderId ?? "—"}
              </p>
              <p>Payment id: {order.razorpayPaymentId ?? "—"}</p>
            </div>
          </AdminSection>

          <AdminSection
            title="Tracking"
            description="Courier details shared with the customer."
            bodyClassName="space-y-3 p-4 sm:p-5"
          >
            <form action={updateOrderTrackingAction} className="space-y-3">
              <input type="hidden" name="id" value={order.id} />
              <FormField label="Tracking number" htmlFor="tracking-number">
                <Input
                  id="tracking-number"
                  name="trackingNumber"
                  defaultValue={order.trackingNumber ?? ""}
                  placeholder="BLR2026001IN"
                  className={inputClass}
                />
              </FormField>
              <FormField label="Carrier" htmlFor="tracking-carrier">
                <Input
                  id="tracking-carrier"
                  name="carrier"
                  defaultValue={order.carrier ?? ""}
                  placeholder="Delhivery"
                  className={inputClass}
                />
              </FormField>
              <FormField label="Tracking URL" htmlFor="tracking-url">
                <Input
                  id="tracking-url"
                  name="trackingUrl"
                  type="url"
                  defaultValue={order.trackingUrl ?? ""}
                  placeholder="https://…"
                  className={inputClass}
                />
              </FormField>
              <SubmitButton
                size="lg"
                variant="outline"
                pendingText="Saving…"
                className="w-full border-line bg-white text-[10px] uppercase tracking-[0.14em]"
              >
                Save tracking
              </SubmitButton>
            </form>
            {order.trackingNumber ? (
              <div className="rounded-md bg-sand/70 px-3 py-2 text-[10px] text-muted-foreground">
                <p className="flex items-center gap-1.5">
                  <Truck className="size-3 text-clay" aria-hidden />
                  {order.carrier ?? "Carrier"} · {order.trackingNumber}
                </p>
                {order.trackingUrl ? (
                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-clay underline-offset-2 hover:underline"
                  >
                    Open tracking
                  </a>
                ) : null}
              </div>
            ) : null}
          </AdminSection>

          <AdminSection
            title="Internal notes"
            description="Only visible to the studio team."
            bodyClassName="space-y-3 p-4 sm:p-5"
          >
            <form action={updateOrderNotesAction} className="space-y-3">
              <input type="hidden" name="id" value={order.id} />
              <FormField label="Notes" htmlFor="order-notes">
                <textarea
                  id="order-notes"
                  name="notes"
                  rows={4}
                  defaultValue={order.notes ?? ""}
                  placeholder="Packing instructions, customer requests…"
                  className={textareaClass}
                />
              </FormField>
              <SubmitButton
                size="lg"
                variant="outline"
                pendingText="Saving…"
                className="w-full border-line bg-white text-[10px] uppercase tracking-[0.14em]"
              >
                Save notes
              </SubmitButton>
            </form>
          </AdminSection>

          <div className="rounded-lg border border-dashed border-line bg-white/50 px-4 py-3 text-[10px] text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <Package className="size-3 text-clay" aria-hidden />
              Shipped: {order.shippedAt ? formatDateTime(order.shippedAt) : "—"}
            </p>
            <p className="mt-1">
              Delivered:{" "}
              {order.deliveredAt ? formatDateTime(order.deliveredAt) : "—"}
            </p>
            {order.cancelledAt ? (
              <p className="mt-1">
                Cancelled: {formatDateTime(order.cancelledAt)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
