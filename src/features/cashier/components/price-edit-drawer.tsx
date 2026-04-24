"use client";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Keypad } from "@/features/cashier/components/keypad";
import { formatRupiah } from "@/features/cashier/format";
import { useCashierStore } from "@/features/cashier/store/use-cashier-store";

export function PriceEditDrawer() {
  const selectedItem = useCashierStore((state) => state.selectedItem);
  const priceEditor = useCashierStore((state) => state.priceEditor);
  const closePriceEdit = useCashierStore((state) => state.closePriceEdit);
  const appendPriceKey = useCashierStore((state) => state.appendPriceKey);
  const submitPriceChange = useCashierStore((state) => state.submitPriceChange);

  return (
    <Drawer open={priceEditor.open} onOpenChange={(open) => !open && closePriceEdit()}>
      <DrawerContent className="mx-auto w-full max-w-3xl">
        <DrawerHeader className="text-left">
          <DrawerTitle>Ubah Harga Aktif</DrawerTitle>
          <DrawerDescription>
            Harga baru berlaku untuk item yang ditambahkan setelah perubahan ini.
          </DrawerDescription>
        </DrawerHeader>
        <div className="grid gap-4 px-4 pb-2 md:grid-cols-[1fr_340px]">
          <div className="rounded-[28px] border border-border/60 bg-muted/20 p-4">
            <div className="text-sm text-muted-foreground">Display terpilih</div>
            <div className="text-xl font-semibold">{selectedItem?.name ?? "-"}</div>
            <div className="mt-6 text-sm text-muted-foreground">Harga baru</div>
            <div className="text-4xl font-semibold tracking-tight">
              {formatRupiah(Number(priceEditor.inputValue || 0))}
            </div>
          </div>
          <Keypad onKeyPress={appendPriceKey} />
        </div>
        <DrawerFooter className="sm:flex-row sm:justify-end">
          <Button variant="outline" size="lg" onClick={closePriceEdit}>
            Batal
          </Button>
          <Button size="lg" onClick={submitPriceChange}>
            Simpan Harga
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
