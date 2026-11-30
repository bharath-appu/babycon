import { CheckCircle2, CircleAlert } from "lucide-react";

type AdminNoticeProps = {
  saved?: string;
  error?: string;
};

export function AdminNotice({ saved, error }: AdminNoticeProps) {
  if (!saved && !error) return null;

  const isError = Boolean(error);

  return (
    <div
      role={isError ? "alert" : "status"}
      className={
        isError
          ? "flex items-start gap-2.5 rounded-md border border-destructive/20 bg-destructive/5 px-3.5 py-3 text-[12px] leading-relaxed text-destructive"
          : "flex items-start gap-2.5 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-[12px] leading-relaxed text-emerald-900"
      }
    >
      {isError ? (
        <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
      )}
      <p>{isError ? error : saved}</p>
    </div>
  );
}
