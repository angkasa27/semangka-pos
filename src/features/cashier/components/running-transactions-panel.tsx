"use client";

import {
  ArchiveIcon,
  ReceiptTextIcon,
  ShoppingBasketIcon,
  Trash2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  CashierEmptyState,
  CashierPanel,
} from "@/features/cashier/components/cashier-ui";
import { formatRupiah, formatWeight } from "@/features/cashier/format";
import {
  getActiveDraft,
  getDraftTotal,
  useCashierStore,
} from "@/features/cashier/store/use-cashier-store";
import { cn } from "@/lib/utils";

export function RunningTransactionsPanel() {
  const drafts = useCashierStore((state) => state.drafts);
  const activeDraftId = useCashierStore((state) => state.activeDraftId);
  const selectDraft = useCashierStore((state) => state.selectDraft);
  const parkActiveDraft = useCashierStore((state) => state.parkActiveDraft);
  const removeDraftLineItem = useCashierStore(
    (state) => state.removeDraftLineItem,
  );
  const openCheckout = useCashierStore((state) => state.openCheckout);
  const activeDraft = useCashierStore((state) => getActiveDraft(state));
  const canSave = Boolean(activeDraft && activeDraft.items.length > 0);

  return (
    <CashierPanel
      title="Transaksi Berjalan"
      description="Daftar transaksi berjalan"
      icon={ShoppingBasketIcon}
      className="grid-rows-[auto_1fr_auto]"
      contentClassName="min-h-0"
      footer={
        <div className="grid w-full gap-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] text-muted-foreground">
              Total sementara
            </span>
            <strong className="text-[16px] font-semibold tracking-[-0.01em]">
              {formatRupiah(getDraftTotal(activeDraft))}
            </strong>
          </div>
          <div className="grid grid-cols-[108px_minmax(0,1fr)] gap-3">
            <Button
              variant="secondary"
              disabled={!canSave}
              onClick={parkActiveDraft}
            >
              <ArchiveIcon data-icon="inline-start" />
              Simpan
            </Button>
            <Button
              disabled={!activeDraft || activeDraft.items.length === 0}
              onClick={openCheckout}
            >
              <ReceiptTextIcon data-icon="inline-start" />
              Checkout
            </Button>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-5 gap-2">
        {drafts.map((draft, index) => (
          <Button
            key={draft.id}
            type="button"
            variant="outline"
            size="touch"
            className={cn(
              "h-11 rounded-lg px-0 font-semibold text-muted-foreground",
              draft.id === activeDraftId &&
                "border-primary bg-primary/10 text-primary",
            )}
            aria-label={`Slot ${index + 1}, ${draft.itemTypeCount} jenis`}
            onClick={() => selectDraft(draft.id)}
          >
            {index + 1}
          </Button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {activeDraft?.items.length ? (
          <div className="flex flex-col">
            {activeDraft.items.map((item, index) => (
              <div key={item.id}>
                {index > 0 ? <Separator className="bg-border/70" /> : null}
                <article className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-3">
                      <strong className="truncate text-[15px] leading-5 font-semibold">
                        {item.displayNameSnapshot}
                      </strong>
                      <span className="whitespace-nowrap text-[15px] font-semibold">
                        {formatRupiah(item.subtotal)}
                      </span>
                    </div>
                    <div className="text-[13px] text-muted-foreground">
                      {formatWeight(item.weightKg)}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="mt-0.5 border-red-200 bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600"
                    aria-label={`Hapus ${item.displayNameSnapshot}`}
                    onClick={() => removeDraftLineItem(item.id)}
                  >
                    <Trash2Icon />
                  </Button>
                </article>
              </div>
            ))}
          </div>
        ) : (
          <CashierEmptyState
            icon={ShoppingBasketIcon}
            title="Draft kosong"
            description="Pilih item dari panel tengah untuk mulai transaksi"
            className="min-h-[140px]"
          />
        )}
      </div>
    </CashierPanel>
  );
}
