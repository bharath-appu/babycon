import type { Metadata } from "next";
import { Boxes } from "lucide-react";
import { prisma } from "@/lib/db";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { AdminNotice } from "@/components/admin/notice";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminSection } from "@/components/admin/admin-section";
import { FormField, inputClass, selectClass } from "@/components/admin/form-field";
import { SubmitButton } from "@/components/admin/submit-button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { adjustInventoryAction } from "../actions";

export const instant = false;
export const metadata: Metadata = { title: "Inventory", description: "Restock and adjust Babycon inventory." };

type Props = { searchParams: Promise<{ saved?: string; error?: string }> };

export default async function InventoryPage({ searchParams }: Props) {
  const sp = await searchParams;
  const all = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { stock: "asc" },
    select: { id: true, name: true, sku: true, stock: true, lowStockThreshold: true },
  });
  const low = all.filter((p) => p.stock <= p.lowStockThreshold).slice(0, 100);
  const out = low.filter((p) => p.stock <= 0).length;

  return (
    <div className="space-y-6">
      <AdminPageHeader eyebrow="Operations" title="Inventory" description={`${out} out of stock · ${low.length} at or below threshold`} />
      <AdminNotice saved={sp.saved} error={sp.error} />
      <AdminSection title="Low stock" description="Restock or set a new stock level. Every change is logged.">
        {low.length === 0 ? (
          <AdminEmptyState icon={Boxes} title="Stock looks healthy" description="No products are at or below their low-stock threshold." />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead className="min-w-[340px]">Adjust</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {low.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <p className="text-[12.5px] font-medium text-ink">{p.name}</p>
                      <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{p.sku}</p>
                    </TableCell>
                    <TableCell>
                      <span className={p.stock <= 0 ? "text-[12px] font-medium text-rose-700" : "text-[12px] font-medium text-amber-700"}>{p.stock}</span>
                      <span className="text-[10px] text-muted-foreground"> / {p.lowStockThreshold}</span>
                    </TableCell>
                    <TableCell>
                      <form action={adjustInventoryAction} className="flex flex-wrap items-end gap-2">
                        <input type="hidden" name="productId" value={p.id} />
                        <FormField label="Mode" htmlFor={`mode-${p.id}`}>
                          <select id={`mode-${p.id}`} name="mode" className={selectClass} defaultValue="restock">
                            <option value="restock">Add stock</option>
                            <option value="adjust">Set stock</option>
                          </select>
                        </FormField>
                        <FormField label="Qty" htmlFor={`value-${p.id}`}>
                          <Input id={`value-${p.id}`} name="value" type="number" min={0} required className={`${inputClass} w-20`} />
                        </FormField>
                        <FormField label="Note" htmlFor={`note-${p.id}`} className="min-w-[120px] flex-1">
                          <Input id={`note-${p.id}`} name="note" placeholder="Optional" className={inputClass} />
                        </FormField>
                        <SubmitButton size="sm" className="h-9 bg-forest text-[10px] uppercase tracking-[0.14em] text-cream">Save</SubmitButton>
                      </form>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </AdminSection>
    </div>
  );
}
