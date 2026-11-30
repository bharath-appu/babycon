import type { ReactNode } from "react";
import { cn } from "cn";
import { Label } from "@/components/ui/label";

export const inputClass =
  "h-9 rounded-md border-line bg-white text-[12.5px] text-ink placeholder:text-muted-foreground/70 focus-visible:border-clay focus-visible:ring-clay/20";

export const selectClass =
  "h-9 w-full rounded-md border border-line bg-white px-2.5 text-[12.5px] text-ink outline-none transition-colors focus-visible:border-clay focus-visible:ring-3 focus-visible:ring-clay/20";

export const textareaClass =
  "min-h-24 w-full rounded-md border border-line bg-white px-2.5 py-2 text-[12.5px] leading-relaxed text-ink outline-none transition-colors placeholder:text-muted-foreground/70 focus-visible:border-clay focus-visible:ring-3 focus-visible:ring-clay/20";

export const checkboxClass =
  "size-3.5 rounded border-line accent-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/40";

type FormFieldProps = {
  label: string;
  htmlFor?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
};

export function FormField({
  label,
  htmlFor,
  hint,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label
        htmlFor={htmlFor}
        className="text-[9px] uppercase tracking-[0.16em] text-muted-foreground"
      >
        {label}
      </Label>
      {children}
      {hint ? (
        <p className="text-[10px] leading-snug text-muted-foreground/80">{hint}</p>
      ) : null}
    </div>
  );
}

type CheckboxFieldProps = {
  name: string;
  label: string;
  defaultChecked?: boolean;
  id?: string;
  hint?: string;
};

export function CheckboxField({
  name,
  label,
  defaultChecked,
  id,
  hint,
}: CheckboxFieldProps) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start gap-2.5 rounded-md border border-line bg-cream/40 px-3 py-2.5"
    >
      <input
        id={id}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        className={cn(checkboxClass, "mt-0.5")}
      />
      <span>
        <span className="block text-[11.5px] text-ink">{label}</span>
        {hint ? (
          <span className="mt-0.5 block text-[10px] leading-snug text-muted-foreground">
            {hint}
          </span>
        ) : null}
      </span>
    </label>
  );
}
