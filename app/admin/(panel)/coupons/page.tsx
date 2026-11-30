import type { Metadata } from "next";
import { Ticket } from "lucide-react";
import { CouponType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatINR } from "@/lib/format";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminNotice } from "@/components/admin/notice";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSection } from "@/components/admin/admin-section";
import { CheckboxField, FormField, inputClass, selectClass } from "@/components/admin/form-field";
import { StatusBadge } from "@/components/admin/status-badge";
import { SubmitButton } from "@/components/admin/submit-button";
import { Input } from "@/components/ui/input";
import { toDateTimeLocalValue } from "@/components/admin/datetime";
import { createCouponAction, toggleCouponAction, updateCouponAction } from "../actions";

export const instant = false;
export const metadata: Metadata = { title: "Coupons", description: "Create and manage Babycon coupons." };

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

const labels: Record<CouponType, string> = { PERCENTAGE: "Percentage", FIXED: "Fixed amount", FREE_SHIPPING: "Free shipping" };

function Fields({ coupon }: { coupon?: { id: string; code: string; description: string | null; type: CouponType; value: unknown; minOrder: unknown; maxUses: number | null; firstOrderOnly: boolean; startsAt: Date | null; expiresAt: Date | null; isActive: boolean } }) {
  const suffix = coupon?.id ?? "new";
  return (
    <>
      {coupon ? <input type="hidden" name="id" value={coupon.id} /> : null}
      <FormField label="Code" htmlFor={`code-${suffix}`}><Input id={`code-${suffix}`} name="code" defaultValue={coupon?.code ?? ""} required className={inputClass} /></FormField>
      <FormField label="Type" htmlFor={`type-${suffix}`}>
        <select id={`type-${suffix}`} name="type" defaultValue={coupon?.type ?? "PERCENTAGE"} className={selectClass}>
          {Object.values(CouponType).map((t) => <option key={t} value={t}>{labels[t]}</option>)}
        </select>
      </FormField>
      <FormField label="Value" htmlFor={`value-${suffix}`} hint="Percentage (1–100), amount in INR, or 0 for free shipping.">
        <Input id={`value-${suffix}`} name="value" type="number" step="0.01" min={0} defaultValue={coupon ? Number(coupon.value) : ""} required className={inputClass} />
      </FormField>
      <FormField label="Min order (₹)" htmlFor={`min-${suffix}`}><Input id={`min-${suffix}`} name="minOrder" type="number" step="0.01" min={0} defaultValue={coupon?.minOrder == null ? "" : Number(coupon.minOrder)} className={inputClass} /></FormField>
      <FormField label="Max uses" htmlFor={`max-${suffix}`}><Input id={`max-${suffix}`} name="maxUses" type="number" min={1} defaultValue={coupon?.maxUses ?? ""} className={inputClass} /></FormField>
      <FormField label="Starts at" htmlFor={`start-${suffix}`}><Input id={`start-${suffix}`} name="startsAt" type="datetime-local" defaultValue={toDateTimeLocalValue(coupon?.startsAt ?? null)} className={inputClass} /></FormField>
      <FormField label="Expires at" htmlFor={`end-${suffix}`}><Input id={`end-${suffix}`} name="expiresAt" type="datetime-local" defaultValue={toDateTimeLocalValue(coupon?.expiresAt ?? null)} className={inputClass} /></FormField>
      <FormField label="Description" htmlFor={`desc-${suffix}`} className="sm:col-span-2"><Input id={`desc-${suffix}`} name="description" defaultValue={coupon?.description ?? ""} className={inputClass} /></FormField>
      <CheckboxField name="firstOrderOnly" label="First order only" defaultChecked={coupon?.firstOrderOnly} />
      <CheckboxField name="isActive" label="Active" defaultChecked={coupon?.isActive ?? true} />
    </>
  );
}

export default async function CouponsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <AdminPageHeader eyebrow="Marketing" title="Coupons" description={`${coupons.length} coupons · ${coupons.filter((c) => c.isActive).length} active`} />
      <AdminNotice saved={sp.saved} error={sp.error} />

      <AdminSection title="Create coupon">
        <form action={createCouponAction} className="grid gap-3 p-4 sm:grid-cols-2">
          <Fields />
          <div className="sm:col-span-2"><SubmitButton size="sm" className="h-9 bg-forest text-[10px] uppercase tracking-[0.14em] text-cream">Create coupon</SubmitButton></div>
        </form>
      </AdminSection>

      <AdminSection title="All coupons">
        {coupons.length === 0 ? <AdminEmptyState icon={Ticket} title="No coupons yet" /> : (
          <div className="divide-y divide-line">
            {coupons.map((c) => (
              <details key={c.id}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="font-serif text-[19px] font-light text-ink">{c.code}</p>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{labels[c.type]} · {c.type === "PERCENTAGE" ? `${Number(c.value)}%` : formatINR(c.value)} · used {c.usedCount}{c.maxUses ? `/${c.maxUses}` : ""}</p>
                  </div>
                  <StatusBadge value={c.isActive ? "ACTIVE" : "INACTIVE"} />
                </summary>
                <form action={updateCouponAction} className="grid gap-3 border-t border-line p-4 sm:grid-cols-2">
                  <Fields coupon={c} />
                  <div className="flex flex-wrap items-end gap-2 sm:col-span-2">
                    <SubmitButton size="sm" className="h-9 bg-forest text-[10px] uppercase tracking-[0.14em] text-cream">Save coupon</SubmitButton>
                    <SubmitButton size="sm" formAction={toggleCouponAction} variant="outline" className="h-9 text-[10px] uppercase tracking-[0.14em]">{c.isActive ? "Deactivate" : "Activate"}</SubmitButton>
                  </div>
                </form>
              </details>
            ))}
          </div>
        )}
      </AdminSection>
    </div>
  );
}
