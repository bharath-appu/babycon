import type { Metadata } from "next";
import { Layers } from "lucide-react";
import { prisma } from "@/lib/db";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminNotice } from "@/components/admin/notice";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSection } from "@/components/admin/admin-section";
import { CheckboxField, FormField, inputClass, textareaClass } from "@/components/admin/form-field";
import { SubmitButton } from "@/components/admin/submit-button";
import { Input } from "@/components/ui/input";
import { updateCollectionAction } from "../actions";

export const instant = false;
export const metadata: Metadata = { title: "Collections", description: "Curate Babycon collections." };

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

export default async function CollectionsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const collections = await prisma.collection.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-6">
      <AdminPageHeader eyebrow="Catalog" title="Collections" description="Edit names, ordering and storefront visibility." />
      <AdminNotice saved={sp.saved} error={sp.error} />
      {collections.length === 0 ? (
        <AdminSection title="Collections"><AdminEmptyState icon={Layers} title="No collections yet" /></AdminSection>
      ) : (
        <div className="space-y-3">
          {collections.map((c) => (
            <details key={c.id} className="rounded-lg border border-line bg-white/60">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                <div>
                  <p className="font-serif text-[19px] font-light text-ink">{c.name}</p>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{c.slug} · {c._count.products} products</p>
                </div>
                <span className="text-[9px] uppercase tracking-[0.14em] text-muted-foreground">{c.isActive ? "Active" : "Hidden"}{c.isFeatured ? " · Featured" : ""}</span>
              </summary>
              <form action={updateCollectionAction} className="grid gap-3 border-t border-line p-4 sm:grid-cols-2">
                <input type="hidden" name="id" value={c.id} />
                <FormField label="Name" htmlFor={`name-${c.id}`}><Input id={`name-${c.id}`} name="name" defaultValue={c.name} required className={inputClass} /></FormField>
                <FormField label="Sort order" htmlFor={`sort-${c.id}`}><Input id={`sort-${c.id}`} name="sortOrder" type="number" defaultValue={c.sortOrder} className={inputClass} /></FormField>
                <FormField label="Description" htmlFor={`desc-${c.id}`} className="sm:col-span-2"><textarea id={`desc-${c.id}`} name="description" defaultValue={c.description ?? ""} className={textareaClass} /></FormField>
                <CheckboxField name="isActive" label="Active" defaultChecked={c.isActive} />
                <CheckboxField name="isFeatured" label="Featured" defaultChecked={c.isFeatured} />
                <div className="sm:col-span-2"><SubmitButton size="sm" className="h-9 bg-forest text-[10px] uppercase tracking-[0.14em] text-cream">Save collection</SubmitButton></div>
              </form>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
