import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "cn";

type AdminPaginationProps = {
  basePath: string;
  page: number;
  totalPages: number;
  params?: Record<string, string | undefined>;
  totalItems?: number;
  pageSize?: number;
};

function buildHref(
  basePath: string,
  page: number,
  params: Record<string, string | undefined>
) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }

  if (page > 1) search.set("page", String(page));

  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function AdminPagination({
  basePath,
  page,
  totalPages,
  params = {},
  totalItems,
  pageSize,
}: AdminPaginationProps) {
  if (totalPages <= 1) return null;

  const from = pageSize ? (page - 1) * pageSize + 1 : null;
  const to =
    pageSize && typeof totalItems === "number"
      ? Math.min(page * pageSize, totalItems)
      : null;

  const linkClass =
    "inline-flex h-8 items-center gap-1 rounded-md border border-line bg-white px-2.5 text-[10px] uppercase tracking-[0.12em] text-ink/65 transition-colors hover:border-clay/40 hover:text-clay";
  const disabledClass =
    "inline-flex h-8 items-center gap-1 rounded-md border border-line bg-sand/50 px-2.5 text-[10px] uppercase tracking-[0.12em] text-muted-foreground/50";

  return (
    <div className="flex flex-col gap-3 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        Page {page} of {totalPages}
        {from && to && typeof totalItems === "number" ? (
          <span className="ml-2 normal-case tracking-normal text-muted-foreground/75">
            ({from}–{to} of {totalItems})
          </span>
        ) : null}
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={buildHref(basePath, page - 1, params)} className={linkClass}>
            <ChevronLeft className="size-3" aria-hidden />
            Previous
          </Link>
        ) : (
          <span className={cn(disabledClass, "cursor-not-allowed")} aria-disabled>
            <ChevronLeft className="size-3" aria-hidden />
            Previous
          </span>
        )}
        {page < totalPages ? (
          <Link href={buildHref(basePath, page + 1, params)} className={linkClass}>
            Next
            <ChevronRight className="size-3" aria-hidden />
          </Link>
        ) : (
          <span className={cn(disabledClass, "cursor-not-allowed")} aria-disabled>
            Next
            <ChevronRight className="size-3" aria-hidden />
          </span>
        )}
      </div>
    </div>
  );
}
