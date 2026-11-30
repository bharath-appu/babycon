import type { ReactNode } from "react";
import { cn } from "cn";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type AdminSectionProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
};

export function AdminSection({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: AdminSectionProps) {
  return (
    <Card className={cn("gap-0 py-0", className)}>
      <CardHeader className="flex-row items-start justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <CardTitle
            role="heading"
            aria-level={2}
            className="font-serif text-[21px] font-light text-ink"
          >
            {title}
          </CardTitle>
          {description ? (
            <CardDescription className="mt-1 text-[11px]">{description}</CardDescription>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </CardHeader>
      <CardContent className={cn("p-0", bodyClassName)}>{children}</CardContent>
    </Card>
  );
}
