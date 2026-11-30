import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, MapPin, Package, User } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { formatDate, formatINR, initials } from "@/lib/format";
import { customerSignOutAction } from "./actions";

export const metadata: Metadata = {
  title: "Your account",
  description: "Your Babycon orders, addresses and account details.",
  robots: { index: false, follow: false },
};

export const instant = false;

const STATUS_LABEL: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/account/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      addresses: { orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] },
      orders: {
        orderBy: { createdAt: "desc" },
        take: 5,
        include: { _count: { select: { items: true } } },
      },
    },
  });

  if (!user) redirect("/account/login");

  const firstName = user.name?.split(" ")[0] ?? "there";

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
      <div className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex size-14 items-center justify-center rounded-full bg-forest font-serif text-xl text-cream">
            {initials(user.name)}
          </span>
          <div>
            <p className="eyebrow text-clay">Your account</p>
            <h1 className="mt-1 font-serif text-[36px] font-light leading-none tracking-[-0.02em] text-ink sm:text-[44px]">
              Hello, {firstName}.
            </h1>
          </div>
        </div>
        <form action={customerSignOutAction}>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-md border border-line px-4 text-[10px] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:border-forest hover:bg-forest hover:text-cream"
          >
            Sign out
          </button>
        </form>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-labelledby="orders-heading">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-clay">Order history</p>
              <h2 id="orders-heading" className="mt-2 font-serif text-3xl font-light tracking-[-0.02em] text-ink">
                Recent orders
              </h2>
            </div>
            <Link
              href="/shop"
              className="hidden items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-muted-foreground hover:text-ink sm:inline-flex"
            >
              Shop again
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          {user.orders.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-line bg-white/60 px-6 py-14 text-center">
              <Package className="mx-auto size-6 text-clay" aria-hidden />
              <p className="mt-4 font-serif text-2xl text-ink">No orders yet</p>
              <p className="mt-2 text-sm text-muted-foreground">
                When you place an order, it will appear here.
              </p>
              <Link href="/shop" className="btn-primary mt-6 h-10 px-6 text-[10px]">
                Start shopping
              </Link>
            </div>
          ) : (
            <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white/70">
              {user.orders.map((order) => (
                <li key={order.id} className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-ink">{order.orderNumber}</p>
                      <span className="rounded-full border border-line px-2 py-0.5 text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                        {STATUS_LABEL[order.status] ?? order.status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDate(order.createdAt)} · {order._count.items}{" "}
                      {order._count.items === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-6 sm:justify-end">
                    <p className="text-sm text-ink">{formatINR(order.total)}</p>
                    <Link
                      href={`/checkout/success?order=${order.orderNumber}`}
                      className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-forest hover:text-coral"
                    >
                      View
                      <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-line bg-white/70 p-5">
            <div className="flex items-center gap-2">
              <User className="size-4 text-clay" aria-hidden />
              <h2 className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink">Account details</h2>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Name</dt>
                <dd className="mt-0.5 text-ink">{user.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Email</dt>
                <dd className="mt-0.5 break-all text-ink">{user.email}</dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Phone</dt>
                <dd className="mt-0.5 text-ink">{user.phone ?? "—"}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-line bg-white/70 p-5">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-clay" aria-hidden />
              <h2 className="text-[10px] font-medium uppercase tracking-[0.18em] text-ink">Saved addresses</h2>
            </div>
            {user.addresses.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">
                No saved addresses yet. Your delivery address is saved with each order.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {user.addresses.map((address) => (
                  <li key={address.id} className="text-sm leading-relaxed text-muted-foreground">
                    <p className="text-[9px] uppercase tracking-[0.14em] text-clay">
                      {address.label}
                      {address.isDefault ? " · Default" : ""}
                    </p>
                    <p className="mt-1 text-ink">{address.fullName}</p>
                    <p>
                      {address.line1}
                      {address.line2 ? `, ${address.line2}` : ""}
                    </p>
                    <p>
                      {address.city}, {address.state} {address.pincode}
                    </p>
                    <p>{address.phone}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
