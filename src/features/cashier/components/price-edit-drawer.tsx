"use client";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { CashierMetricField } from "@/features/cashier/components/cashier-ui";
import { formatRupiah } from "@/features/cashier/format";
import { CashierKeypad } from "@/features/cashier/components/keypad";
import { useCashierStore } from "@/features/cashier/store/use-cashier-store";
import { Button } from "@/components/ui/button";

export function PriceEditDrawer() {
  const selectedItem = useCashierStore((state) => state.selectedItem);
  const priceEditor = useCashierStore((state) => state.priceEditor);
  const closePriceEdit = useCashierStore((state) => state.closePriceEdit);
  const appendPriceKey = useCashierStore((state) => state.appendPriceKey);
  const submitPriceChange = useCashierStore((state) => state.submitPriceChange);

  return (
    <Drawer
      open={priceEditor.open}
      onOpenChange={(open) => !open && closePriceEdit()}
    >
      <DrawerContent className="mx-auto w-full max-w-3xl rounded-t-[28px] border-border/85 bg-card/98">
        <DrawerHeader className="text-left">
          <DrawerTitle className="text-[22px] font-semibold tracking-[-0.01em]">
            Ubah Harga Aktif
          </DrawerTitle>
          <DrawerDescription className="text-[14px] leading-6">
            Harga baru berlaku untuk item yang ditambahkan setelah perubahan
            ini.
          </DrawerDescription>
        </DrawerHeader>
        <div className="grid gap-4 px-4 pb-2 md:grid-cols-[1fr_340px]">
          <div className="grid gap-4 rounded-[24px] border border-border/85 bg-secondary/45 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
            <div>
              <div className="text-[13px] text-muted-foreground">
                Display terpilih
              </div>
              <div className="text-[22px] font-semibold tracking-[-0.02em]">
                {selectedItem?.name ?? "-"}
              </div>
            </div>
            <CashierMetricField
              label="Harga baru"
              value={formatRupiah(Number(priceEditor.inputValue || 0))}
              active
              valueClassName="text-[24px] tracking-[-0.02em]"
            />
          </div>
          <CashierKeypad onKeyPress={appendPriceKey} />
        </div>
        <DrawerFooter className="sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={closePriceEdit}>
            Batal
          </Button>
          <Button onClick={submitPriceChange}>Simpan Harga</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
