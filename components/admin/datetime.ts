const IST = "Asia/Kolkata";

/** Formats a Date as a `datetime-local` value in Asia/Kolkata. */
export function toDateTimeLocalValue(value: Date | null): string {
  if (!value) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(value);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "00";

  return `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}`;
}

/** Parses a `datetime-local` value as Asia/Kolkata time. */
export function parseDateTimeLocalValue(value: string): Date | null {
  const trimmed = value.trim();
  if (!trimmed) return null;

  const normalized = trimmed.slice(0, 16);
  const date = new Date(`${normalized}:00+05:30`);

  return Number.isNaN(date.getTime()) ? null : date;
}
