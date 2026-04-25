"use client";

import { PencilLineIcon, ScaleIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  CashierMetricField,
  fruitToneClasses,
} from "@/features/cashier/components/cashier-ui";
import { CashierKeypad } from "@/features/cashier/components/keypad";
import { formatRupiah } from "@/features/cashier/format";
import { useCashierStore } from "@/features/cashier/store/use-cashier-store";
import { cn } from "@/lib/utils";

export function PriceEditSheet() {
  const selectedItem = useCashierStore((state) => state.selectedItem);
  const priceEditor = useCashierStore((state) => state.priceEditor);
  const closePriceEdit = useCashierStore((state) => state.closePriceEdit);
  const appendPriceKey = useCashierStore((state) => state.appendPriceKey);
  const submitPriceChange = useCashierStore((state) => state.submitPriceChange);

  const nextPriceValue = Number(priceEditor.inputValue || 0);
  const canSubmit = Boolean(selectedItem && nextPriceValue > 0);

  return (
    <Sheet
      open={priceEditor.open}
      onOpenChange={(open) => !open && closePriceEdit()}
    >
      <SheetContent
        side="right"
        className="gap-0 overflow-hidden border border-border/85 bg-card/98 px-0 py-0 shadow-[0_24px_56px_-32px_rgba(15,23,42,0.34)] w-64"
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="grid grid-cols-[40px_minmax(0,1fr)] items-start gap-x-3 gap-y-0 border-b border-border/85 px-4 pt-4 pb-3">
            <div className="flex size-10 items-center justify-center rounded-lg border border-border/85 bg-background/95 text-muted-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
              <ScaleIcon className="size-[18px]" />
            </div>
            <div className="min-w-0 pt-0.5 pr-10">
              <div className="text-[15px] leading-5 font-semibold tracking-[-0.01em] text-foreground">
                Ubah Harga Aktif
              </div>
              <div className="pt-0.5 text-[13px] leading-5 text-muted-foreground">
                Atur harga aktif item
              </div>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2 px-4 py-3">
            <div className="grid gap-2 rounded-[20px] border border-border/85 bg-background/92 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
              <div
                className={cn(
                  "grid aspect-square w-full place-items-center rounded-lg text-white",
                  selectedItem
                    ? (fruitToneClasses[selectedItem.imageTone] ??
                        fruitToneClasses.pinkRose)
                    : "bg-muted",
                )}
              >
                <span className="text-[40px] leading-none">
                  {selectedItem?.imageEmoji ?? "🏷️"}
                </span>
              </div>
              <div className="grid gap-1">
                <strong className="truncate text-[15px] leading-5 font-semibold">
                  {selectedItem?.name ?? "-"}
                </strong>
                <span className="text-[13px] leading-5 font-semibold text-muted-foreground">
                  {formatRupiah(selectedItem?.pricePerKg ?? 0)}/kg
                </span>
              </div>
            </div>

            <CashierMetricField
              label="Harga baru"
              value={
                priceEditor.inputValue
                  ? formatRupiah(nextPriceValue)
                  : "Belum diubah"
              }
              active={Boolean(priceEditor.inputValue)}
              disabled={!selectedItem}
              valueClassName={cn(
                !priceEditor.inputValue &&
                  "text-[14px] font-medium text-muted-foreground",
              )}
            />

            <div className="mt-auto grid gap-2 border-t border-border/70 pt-2">
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  Input harga
                </div>
                <small className="text-muted-foreground">Rupiah per kg</small>
              </div>
              <CashierKeypad
                onKeyPress={appendPriceKey}
                buttonClassName="h-12 rounded-lg text-[0.98rem]"
              />
              <Button disabled={!canSubmit} onClick={submitPriceChange}>
                Simpan Harga
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
