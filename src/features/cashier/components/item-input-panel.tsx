"use client";

import {
  HandPlatterIcon,
  PencilLineIcon,
  PlusIcon,
  ScaleIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  CashierEmptyState,
  CashierMetricField,
  CashierPanel,
  fruitToneClasses,
} from "@/features/cashier/components/cashier-ui";
import { formatInputWeight, formatRupiah } from "@/features/cashier/format";
import { CashierKeypad } from "@/features/cashier/components/keypad";
import { useCashierStore } from "@/features/cashier/store/use-cashier-store";
import { cn } from "@/lib/utils";

export function ItemInputPanel() {
  const selectedItem = useCashierStore((state) => state.selectedItem);
  const weightInput = useCashierStore((state) => state.weightInput);
  const liveSubtotal = useCashierStore((state) => state.liveSubtotal);
  const appendWeightKey = useCashierStore((state) => state.appendWeightKey);
  const addSelectedItemToDraft = useCashierStore(
    (state) => state.addSelectedItemToDraft,
  );
  const openPriceEdit = useCashierStore((state) => state.openPriceEdit);
  const disabled = !selectedItem;

  return (
    <CashierPanel
      title="Input Barang"
      description="Atur harga dan berat"
      icon={ScaleIcon}
      className="grid-rows-[auto_auto_1fr_auto]"
      contentClassName="min-h-0"
      footer={
        <div className="w-full space-y-3">
          <div className="mt-auto grid gap-2">
            <div className="flex items-center justify-between gap-3 text-[13px]">
              <span className="font-semibold text-foreground">Input berat</span>
              <small className="text-muted-foreground">Tetap fokus di kg</small>
            </div>
            <CashierKeypad onKeyPress={appendWeightKey} disabled={disabled} />
          </div>
          <Button
            className="w-full"
            disabled={disabled || !weightInput}
            onClick={addSelectedItemToDraft}
          >
            <PlusIcon data-icon="inline-start" />
            Tambah
          </Button>
        </div>
      }
    >
      {selectedItem ? (
        <div
          data-testid="item-preview"
          className="grid min-h-[184px] gap-3 rounded-[20px] border border-border/85 bg-background/92 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]"
        >
          {/* <div className="grid gap-0.5">
            <strong className="text-[15px] leading-5 font-semibold">
              {selectedItem.name}
            </strong>
            <span className="text-[13px] text-muted-foreground">
              {formatRupiah(selectedItem.pricePerKg)}/kg
            </span>
          </div> */}
          <div
            className={cn(
              "grid min-h-[112px] flex-1 place-items-center rounded-[18px] text-white",
              fruitToneClasses[selectedItem.imageTone] ??
                fruitToneClasses.pinkRose,
            )}
          >
            <span className="text-[42px] leading-none">
              {selectedItem.imageEmoji}
            </span>
          </div>
        </div>
      ) : (
        <CashierEmptyState
          testId="item-preview"
          icon={HandPlatterIcon}
          title="Belum ada item dipilih"
          description="Pilih display dari panel tengah untuk mulai menimbang."
        />
      )}

      <div className="grid gap-2">
        <CashierMetricField
          label="Harga"
          value={
            selectedItem
              ? formatRupiah(selectedItem.pricePerKg)
              : formatRupiah(0)
          }
          disabled={disabled}
          action={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="rounded-full text-muted-foreground disabled:text-muted-foreground"
              aria-label="Edit harga"
              disabled={disabled}
              onClick={openPriceEdit}
            >
              <PencilLineIcon />
            </Button>
          }
        />
        <CashierMetricField
          label="Total"
          value={formatRupiah(liveSubtotal)}
          disabled={disabled}
        />
        <CashierMetricField
          label="Berat"
          value={formatInputWeight(weightInput)}
          active={!disabled}
          disabled={disabled}
          valueClassName="text-[15px] font-bold"
        />
      </div>
    </CashierPanel>
  );
}
