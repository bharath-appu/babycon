import { cn } from "cn";

const tones: Record<string, string> = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-800",
  CONFIRMED: "border-sky-200 bg-sky-50 text-sky-800",
  PROCESSING: "border-indigo-200 bg-indigo-50 text-indigo-800",
  SHIPPED: "border-blue-200 bg-blue-50 text-blue-800",
  DELIVERED: "border-emerald-200 bg-emerald-50 text-emerald-800",
  CANCELLED: "border-rose-200 bg-rose-50 text-rose-800",
  REFUNDED: "border-stone-200 bg-stone-100 text-stone-700",
  PAID: "border-emerald-200 bg-emerald-50 text-emerald-800",
  FAILED: "border-rose-200 bg-rose-50 text-rose-800",
  PARTIALLY_REFUNDED: "border-amber-200 bg-amber-50 text-amber-800",
  ACTIVE: "border-emerald-200 bg-emerald-50 text-emerald-800",
  INACTIVE: "border-stone-200 bg-stone-100 text-stone-600",
  ADMIN: "border-forest/15 bg-forest/5 text-forest",
  MANAGER: "border-clay/20 bg-clay/10 text-clay",
  VIEWER: "border-stone-200 bg-stone-100 text-stone-600",
  CUSTOMER: "border-line bg-sand text-ink/65",
};

type StatusBadgeProps = {
  value: string;
  label?: string;
  className?: string;
};

export function StatusBadge({ value, label, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2 py-0.5 text-[8.5px] font-medium uppercase tracking-[0.12em]",
        tones[value] ?? "border-line bg-sand text-ink/65",
        className
      )}
    >
      {label ?? value.toLowerCase().replaceAll("_", " ")}
    </span>
  );
}
