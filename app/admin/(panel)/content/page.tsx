import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { prisma } from "@/lib/db";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminNotice } from "@/components/admin/notice";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSection } from "@/components/admin/admin-section";
import { CheckboxField, FormField, inputClass, textareaClass } from "@/components/admin/form-field";
import { StatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/submit-button";
import { Input } from "@/components/ui/input";
import {
  toggleBannerAction,
  toggleFaqAction,
  toggleHomepageSectionAction,
  updateBannerAction,
  updateHomepageSectionAction,
} from "../actions";

export const instant = false;
export const metadata: Metadata = { title: "Content", description: "Edit Babycon banners, homepage sections and FAQs." };

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

export default async function ContentPage({ searchParams }: Props) {
  const sp = await searchParams;
  const [banners, sections, faqs] = await Promise.all([
    prisma.banner.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.homepageSection.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.faq.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <AdminPageHeader eyebrow="CMS" title="Content" description="Banners, homepage sections and FAQs." />
      <AdminNotice saved={sp.saved} error={sp.error} />

      <AdminSection title="Banners" description="Hero and editorial banners.">
        {banners.length === 0 ? <AdminEmptyState icon={FileText} title="No banners" /> : (
          <div className="divide-y divide-line">
            {banners.map((b) => (
              <details key={b.id} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="text-[12.5px] font-medium text-ink">{b.headline}</p>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{b.key}</p>
                  </div>
                  <StatusBadge value={b.isActive ? "ACTIVE" : "INACTIVE"} />
                </summary>
                <form action={updateBannerAction} className="grid gap-3 border-t border-line p-4 sm:grid-cols-2">
                  <input type="hidden" name="id" value={b.id} />
                  <FormField label="Eyebrow" htmlFor={`be-${b.id}`}><Input id={`be-${b.id}`} name="eyebrow" defaultValue={b.eyebrow ?? ""} className={inputClass} /></FormField>
                  <FormField label="Headline" htmlFor={`bh-${b.id}`}><Input id={`bh-${b.id}`} name="headline" defaultValue={b.headline} required className={inputClass} /></FormField>
                  <FormField label="Subheadline" htmlFor={`bs-${b.id}`} className="sm:col-span-2"><textarea id={`bs-${b.id}`} name="subheadline" defaultValue={b.subheadline ?? ""} className={textareaClass} /></FormField>
                  <FormField label="CTA label" htmlFor={`bl-${b.id}`}><Input id={`bl-${b.id}`} name="ctaLabel" defaultValue={b.ctaLabel ?? ""} className={inputClass} /></FormField>
                  <FormField label="CTA href" htmlFor={`bc-${b.id}`}><Input id={`bc-${b.id}`} name="ctaHref" defaultValue={b.ctaHref ?? ""} className={inputClass} /></FormField>
                  <FormField label="Image" htmlFor={`bi-${b.id}`}><Input id={`bi-${b.id}`} name="image" defaultValue={b.image ?? ""} className={inputClass} /></FormField>
                  <FormField label="Sort order" htmlFor={`bo-${b.id}`}><Input id={`bo-${b.id}`} name="sortOrder" type="number" defaultValue={b.sortOrder} className={inputClass} /></FormField>
                  <FormField label="Background" htmlFor={`bb-${b.id}`}><Input id={`bb-${b.id}`} name="bgColor" defaultValue={b.bgColor ?? ""} className={inputClass} /></FormField>
                  <CheckboxField name="isActive" label="Active" defaultChecked={b.isActive} />
                  <div className="flex items-end gap-2 sm:col-span-2">
                    <SubmitButton size="sm" className="h-9 bg-forest text-[10px] uppercase tracking-[0.14em] text-cream">Save banner</SubmitButton>
                    <SubmitButton size="sm" formAction={toggleBannerAction} variant="outline" className="h-9 text-[10px] uppercase tracking-[0.14em]">Toggle visibility</SubmitButton>
                  </div>
                </form>
              </details>
            ))}
          </div>
        )}
      </AdminSection>

      <AdminSection title="Homepage sections" description="Show, hide and rename homepage chapters.">
        <div className="divide-y divide-line">
          {sections.map((s) => (
            <details key={s.id}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                <p className="text-[12.5px] font-medium text-ink">{s.title ?? s.type}</p>
                <StatusBadge value={s.isVisible ? "ACTIVE" : "INACTIVE"} />
              </summary>
              <form action={updateHomepageSectionAction} className="grid gap-3 border-t border-line p-4 sm:grid-cols-2">
                <input type="hidden" name="id" value={s.id} />
                <FormField label="Title" htmlFor={`st-${s.id}`}><Input id={`st-${s.id}`} name="title" defaultValue={s.title ?? ""} className={inputClass} /></FormField>
                <FormField label="Sort order" htmlFor={`so-${s.id}`}><Input id={`so-${s.id}`} name="sortOrder" type="number" defaultValue={s.sortOrder} className={inputClass} /></FormField>
                <FormField label="Subtitle" htmlFor={`ss-${s.id}`} className="sm:col-span-2"><textarea id={`ss-${s.id}`} name="subtitle" defaultValue={s.subtitle ?? ""} className={textareaClass} /></FormField>
                <CheckboxField name="isVisible" label="Visible" defaultChecked={s.isVisible} />
                <div className="flex items-end gap-2 sm:col-span-2">
                  <SubmitButton size="sm" className="h-9 bg-forest text-[10px] uppercase tracking-[0.14em] text-cream">Save section</SubmitButton>
                  <SubmitButton size="sm" formAction={toggleHomepageSectionAction} variant="outline" className="h-9 text-[10px] uppercase tracking-[0.14em]">Toggle visibility</SubmitButton>
                </div>
              </form>
            </details>
          ))}
        </div>
      </AdminSection>

      <AdminSection title="FAQs" description="Toggle published questions.">
        <div className="divide-y divide-line">
          {faqs.map((f) => (
            <div key={f.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="text-[12.5px] text-ink">{f.question}</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{f.category ?? "General"} · #{f.sortOrder}</p>
              </div>
              <form action={toggleFaqAction}>
                <input type="hidden" name="id" value={f.id} />
                <SubmitButton size="sm" variant="outline" className="h-8 text-[9px] uppercase tracking-[0.14em]">{f.isActive ? "Unpublish" : "Publish"}</SubmitButton>
              </form>
            </div>
          ))}
        </div>
      </AdminSection>
    </div>
  );
}
