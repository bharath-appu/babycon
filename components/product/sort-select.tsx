"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpDown, ChevronDown } from "lucide-react";

type Option = { value: string; label: string; href: string };

type Props = {
  value: string;
  options: Option[];
};

/**
 * Compact native select used on small screens, where a row of sort chips
 * would overflow. The server passes pre-built hrefs so the filters that are
 * already active survive the navigation.
 */
export function SortSelect({ value, options }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <label
      className={`relative inline-flex h-9 items-center gap-2 rounded-full border border-line bg-white pl-3.5 text-[11px] font-semibold text-ink shadow-sm transition-opacity sm:hidden ${
        pending ? "opacity-60" : ""
      }`}
    >
      <ArrowUpDown className="size-3.5 text-coral" />
      <span className="sr-only">Sort products</span>
      <select
        value={value}
        disabled={pending}
        onChange={(event) => {
          const next = options.find((option) => option.value === event.target.value);
          if (!next) return;
          startTransition(() => router.push(next.href));
        }}
        className="h-full appearance-none bg-transparent pr-7 text-[11px] font-semibold text-ink outline-none"
      >
        {options.map((option) => (
          <option key={option.value || "featured"} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 size-3.5 text-ink/50" />
    </label>
  );
}
