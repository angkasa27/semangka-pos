"use client";

import { ScanSearchIcon } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  CashierPanel,
  fruitToneClasses,
} from "@/features/cashier/components/cashier-ui";
import { formatRupiah } from "@/features/cashier/format";
import {
  getCatalogItemAriaLabel,
  useCashierStore,
} from "@/features/cashier/store/use-cashier-store";
import { cn } from "@/lib/utils";

const ALL_FILTER_VALUE = "__all__";

export function ItemCatalogPanel() {
  const filterLevels = useCashierStore((state) => state.filterLevels);
  const visibleCatalogItems = useCashierStore(
    (state) => state.visibleCatalogItems,
  );
  const selectedItemId = useCashierStore((state) => state.selectedItemId);
  const selectFilterOption = useCashierStore(
    (state) => state.selectFilterOption,
  );
  const selectCatalogItem = useCashierStore((state) => state.selectCatalogItem);

  return (
    <CashierPanel
      title="Pilih Barang"
      description="Jelajahi kategori atau pilih langsung."
      icon={ScanSearchIcon}
      className="grid-rows-[auto_1fr]"
      contentClassName="min-h-0"
    >
      <div className="grid gap-3">
        {filterLevels.map((level, index) => {
          const value = level.selectedId
            ? [level.selectedId]
            : level.allLabel
              ? [ALL_FILTER_VALUE]
              : [];

          return (
            <ToggleGroup
              key={level.id}
              value={value}
              spacing={8}
              size="sm"
              className="flex w-full flex-wrap gap-2"
              onValueChange={(nextValue) => {
                const nextSelection = nextValue[0];
                selectFilterOption(
                  index,
                  nextSelection && nextSelection !== ALL_FILTER_VALUE
                    ? nextSelection
                    : null,
                );
              }}
            >
              {level.allLabel ? (
                <ToggleGroupItem
                  value={ALL_FILTER_VALUE}
                  aria-label={level.allLabel}
                  variant="outline"
                  className="rounded-full"
                >
                  {level.allLabel}
                </ToggleGroupItem>
              ) : null}
              {level.options.map((option) => (
                <ToggleGroupItem
                  key={option.id}
                  value={option.id}
                  aria-label={option.label}
                  variant="outline"
                  className="rounded-full"
                >
                  {option.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          );
        })}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-3 content-start gap-3 overflow-y-auto pr-1">
        {visibleCatalogItems.map((item) => {
          const selected = item.id === selectedItemId;

          return (
            <button
              key={item.id}
              type="button"
              className={cn(
                "grid gap-3 rounded-[20px] border border-border/85 bg-card px-3 py-3 text-left shadow-[0_10px_22px_-20px_rgba(15,23,42,0.24)] transition-[border-color,background-color,transform,box-shadow] hover:border-primary/25 active:translate-y-px",
                selected &&
                  "border-primary bg-primary/10 shadow-[0_12px_22px_-20px_rgba(45,91,255,0.42)]",
              )}
              aria-label={getCatalogItemAriaLabel(item)}
              onClick={() => selectCatalogItem(item.id)}
            >
              <div
                className={cn(
                  "grid aspect-square place-items-center rounded-lg text-white",
                  fruitToneClasses[item.imageTone] ?? fruitToneClasses.pinkRose,
                )}
              >
                <span className="text-[40px] leading-none">
                  {item.imageEmoji}
                </span>
              </div>
              <div className="grid gap-1">
                <strong className="truncate text-[15px] leading-5 font-semibold">
                  {item.name}
                </strong>
                <span className="text-[13px] leading-5 font-semibold text-muted-foreground">
                  {formatRupiah(item.pricePerKg)}/kg
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </CashierPanel>
  );
}
