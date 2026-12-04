import { useEffect, useState } from "react";
import { Clock, RefreshCw, RotateCcw, ShieldAlert, Trash2 } from "lucide-react";
import { TRASH_TTL_MS, type TrashItem } from "../../lib/catalog-store";
import { Panel, formatDate } from "./shared";

const kindLabels: Record<string, string> = {
  product: "Product",
  category: "Category",
  collection: "Collection",
  banner: "Banner",
  testimonial: "Review",
  faq: "FAQ",
  media: "Media",
  sentence: "Moving sentence",
  instagram: "Instagram item",
  age: "Age circle",
  order: "Order",
};

function remainingLabel(item: TrashItem, now: number) {
  const expires = new Date(item.deletedAt).getTime() + TRASH_TTL_MS;
  const left = expires - now;
  if (left <= 0) return "Deleting now";
  const hours = Math.floor(left / (60 * 60 * 1000));
  const minutes = Math.floor((left % (60 * 60 * 1000)) / (60 * 1000));
  return `${hours}h ${String(minutes).padStart(2, "0")}m left`;
}

export function TrashSection({
  items,
  onRestore,
  onDelete,
  onEmpty,
}: {
  items: TrashItem[];
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
  onEmpty: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-5">
      <Panel
        title="Recently deleted"
        subtitle="Everything deleted from the studio lands here. Items auto-delete after 48 hours — you can restore them before then."
        action={
          items.length ? (
            <button
              type="button"
              onClick={() => {
                if (!confirmEmpty) {
                  setConfirmEmpty(true);
                  return;
                }
                setConfirmEmpty(false);
                onEmpty();
              }}
              className={`btn h-9 px-4 text-[11px] ${confirmEmpty ? "bg-berry text-white" : "btn-outline text-berry"}`}
            >
              <Trash2 className="size-3.5" /> {confirmEmpty ? "Confirm empty trash" : "Empty trash"}
            </button>
          ) : null
        }
      >
        {confirmEmpty ? (
          <div className="mb-3 rounded-xl border border-berry/30 bg-berry/5 px-3 py-2 text-[11px] font-semibold text-berry">
            Click “Confirm empty trash” again to permanently delete every item below. This cannot be undone.
          </div>
        ) : null}

        {items.length ? (
          <div className="space-y-2">
            {items.map((item) => {
              const confirming = confirmId === item.id;
              return (
                <div key={item.id} className="flex flex-col gap-3 rounded-2xl border border-line bg-sand p-3 sm:flex-row sm:items-center">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blush text-berry">
                    <Trash2 className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="truncate text-[12px] font-semibold text-navy">{item.label}</p>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-mauve">
                        {kindLabels[item.kind] ?? item.kind}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] text-mauve">Deleted {formatDate(item.deletedAt)}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1 rounded-full bg-[#fff3da] px-2.5 py-1 text-[10px] font-bold text-[#a86b00]">
                      <Clock className="size-3" /> {remainingLabel(item, now)}
                    </span>
                    <button type="button" onClick={() => onRestore(item.id)} className="btn btn-outline h-8 px-3 text-[10px]">
                      <RotateCcw className="size-3" /> Restore
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirming) {
                          setConfirmId(null);
                          onDelete(item.id);
                          return;
                        }
                        setConfirmId(item.id);
                      }}
                      className={`btn h-8 px-3 text-[10px] ${confirming ? "bg-berry text-white" : "btn-outline text-berry"}`}
                    >
                      <Trash2 className="size-3" /> {confirming ? "Confirm delete" : "Delete forever"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-line p-10 text-center">
            <ShieldAlert className="mx-auto size-7 text-mauve" />
            <p className="mt-2 text-sm font-semibold text-navy">Trash is empty</p>
            <p className="mt-1 text-xs text-mauve">Deleted products, banners, age circles, orders and sentences will appear here for 48 hours.</p>
          </div>
        )}
      </Panel>

      <div className="rounded-2xl border border-line bg-white p-5">
        <p className="eyebrow text-cerulean">How it works</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {[
            { title: "1. Delete", text: "Every delete button moves the item here with a confirmation step." },
            { title: "2. Restore", text: "Changed your mind? Restore puts it straight back in the storefront." },
            { title: "3. 48 hours", text: "Expired items are purged automatically. Delete forever removes instantly." },
          ].map((step) => (
            <div key={step.title} className="rounded-xl bg-sand p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-navy"><RefreshCw className="size-3 text-berry" /> {step.title}</p>
              <p className="mt-1 text-[10px] leading-relaxed text-mauve">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
