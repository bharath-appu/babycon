import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type AdminEmptyStateProps = {
  icon: LucideIcon;
  title: string;
  description?: string;
  children?: ReactNode;
};

export function AdminEmptyState({
  icon: Icon,
  title,
  description,
  children,
}: AdminEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-sand text-clay">
        <Icon className="size-5" aria-hidden />
      </span>
      <p className="mt-4 font-serif text-[22px] font-light text-ink">{title}</p>
      {description ? (
        <p className="mt-1.5 max-w-sm text-[12px] leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </div>
  );
}
