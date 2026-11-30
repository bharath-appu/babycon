import type { Metadata } from "next";
import { Settings } from "lucide-react";
import { prisma } from "@/lib/db";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminNotice } from "@/components/admin/notice";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSection } from "@/components/admin/admin-section";
import { FormField, textareaClass } from "@/components/admin/form-field";
import { SubmitButton } from "@/components/admin/submit-button";
import { updateSiteSettingAction } from "../actions";

export const instant = false;
export const metadata: Metadata = { title: "Settings", description: "Babycon site settings." };

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

function pretty(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

export default async function SettingsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const settings = await prisma.siteSetting.findMany({ orderBy: { key: "asc" } });

  return (
    <div className="space-y-6">
      <AdminPageHeader eyebrow="Configuration" title="Settings" description="Store-wide values stored as JSON." />
      <AdminNotice saved={sp.saved} error={sp.error} />
      {settings.length === 0 ? (
        <AdminSection title="Settings"><AdminEmptyState icon={Settings} title="No settings found" /></AdminSection>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {settings.map((s) => (
            <form key={s.id} action={updateSiteSettingAction} className="rounded-lg border border-line bg-white/70 p-4">
              <input type="hidden" name="id" value={s.id} />
              <div className="flex items-center justify-between gap-3">
                <p className="text-[12.5px] font-medium text-ink">{s.key}</p>
                <span className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">JSON</span>
              </div>
              <FormField label="Value" htmlFor={`value-${s.id}`} className="mt-3">
                <textarea id={`value-${s.id}`} name="value" defaultValue={pretty(s.value)} className={`${textareaClass} font-mono`} rows={6} spellCheck={false} />
              </FormField>
              <div className="mt-3">
                <SubmitButton size="sm" className="h-9 bg-forest text-[10px] uppercase tracking-[0.14em] text-cream">Save setting</SubmitButton>
              </div>
            </form>
          ))}
        </div>
      )}
    </div>
  );
}
