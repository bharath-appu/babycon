import Link from "next/link";
import { cn } from "cn";

export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Babycon — home"
      className={cn(
        "inline-flex items-baseline gap-1.5 text-current transition-opacity hover:opacity-80",
        className
      )}
    >
      <span className="font-serif text-[27px] font-semibold leading-none tracking-[-0.045em]">
        babycon
      </span>
      <span className="mb-1.5 size-2 rounded-full bg-coral" aria-hidden />
    </Link>
  );
}
