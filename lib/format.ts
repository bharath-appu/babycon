const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrPrecise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const date = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Kolkata",
});

type Numeric = number | string | { toString(): string };

const toNumber = (value: Numeric) =>
  typeof value === "number" ? value : Number(value.toString());

/** ₹1,499 — the storefront's default money format. */
export function formatINR(value: Numeric): string {
  return inr.format(toNumber(value));
}

/** ₹1,499.00 — for invoices and line items. */
export function formatINRPrecise(value: Numeric): string {
  return inrPrecise.format(toNumber(value));
}

/** 28 Nov 2026 — the storefront's default date format. */
export function formatDate(value: Date | string): string {
  return date.format(typeof value === "string" ? new Date(value) : value);
}

/** 28 Nov 2026, 4:32 pm — for order timelines and admin tables. */
export function formatDateTime(value: Date | string): string {
  return dateTime.format(typeof value === "string" ? new Date(value) : value);
}

export function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function initials(name?: string | null): string {
  if (!name) return "BC";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
