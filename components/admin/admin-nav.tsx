"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartColumn,
  Boxes,
  FileText,
  Layers,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Ticket,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  ready?: boolean;
};

const items: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, ready: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/collections", label: "Collections", icon: Layers },
  { href: "/admin/content", label: "Content", icon: FileText },
  { href: "/admin/coupons", label: "Coupons", icon: Ticket },
  { href: "/admin/analytics", label: "Analytics", icon: ChartColumn },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav({ layout = "vertical" }: { layout?: "vertical" | "horizontal" }) {
  const pathname = usePathname();
  const horizontal = layout === "horizontal";

  return (
    <nav
      aria-label="Admin sections"
      className={cn(
        horizontal
          ? "flex items-center gap-1 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          : "flex flex-col gap-0.5"
      )}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        const shared = cn(
          "group flex items-center gap-3 rounded-md px-3 text-[12.5px] transition-colors",
          horizontal ? "h-9 shrink-0" : "h-10",
          active
            ? "bg-white/10 text-cream"
            : "text-cream/60 hover:bg-white/5 hover:text-cream"
        );

        if (!item.ready) {
          return (
            <span
              key={item.href}
              aria-disabled="true"
              title="Coming in a later step"
              className={cn(shared, "cursor-not-allowed opacity-55 hover:bg-transparent hover:text-cream/60")}
            >
              <Icon className="size-4 shrink-0" aria-hidden />
              <span className="whitespace-nowrap">{item.label}</span>
              {!horizontal ? (
                <span className="ml-auto text-[8.5px] uppercase tracking-[0.16em] text-cream/45">
                  Soon
                </span>
              ) : null}
            </span>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={shared}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            <span className="whitespace-nowrap">{item.label}</span>
            {active ? (
              <span className="ml-auto size-1.5 rounded-full bg-clay" aria-hidden />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
