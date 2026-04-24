"use client";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Keypad } from "@/features/cashier/components/keypad";
import { formatRupiah } from "@/features/cashier/format";
import {
  getActiveDraft,
  getCheckoutChange,
  getDraftTotal,
  useCashierStore,
} from "@/features/cashier/store/use-cashier-store";

export function CheckoutOverlay() {
  const checkout = useCashierStore((state) => state.checkout);
  const activeDraft = useCashierStore((state) => getActiveDraft(state));
  const closeCheckout = useCashierStore((state) => state.closeCheckout);
  const applyQuickCashAmount = useCashierStore((state) => state.applyQuickCashAmount);
  const appendCheckoutCashKey = useCashierStore((state) => state.appendCheckoutCashKey);
  const completeCheckout = useCashierStore((state) => state.completeCheckout);
  const change = useCashierStore((state) => getCheckoutChange(state));

  return (
    <Dialog open={checkout.open} onOpenChange={(open) => !open && closeCheckout()}>
      <DialogContent className="max-w-4xl p-0" showCloseButton={false}>
        <DialogHeader className="px-5 pt-5">
          <DialogTitle>Checkout Tunai</DialogTitle>
          <DialogDescription>
            Selesaikan pembayaran tanpa meninggalkan layar kasir.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 px-5 pb-5 md:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-4">
            <div className="rounded-[28px] border border-border/60 bg-muted/20 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">Total belanja</span>
                <Badge variant="secondary">{activeDraft?.itemTypeCount ?? 0} jenis</Badge>
              </div>
              <div className="text-4xl font-semibold">{formatRupiah(getDraftTotal(activeDraft))}</div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-border/60 bg-background p-4">
                <div className="text-sm text-muted-foreground">Uang diterima</div>
                <div className="text-2xl font-semibold">
                  {formatRupiah(Number(checkout.cashReceivedInput || 0))}
                </div>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background p-4">
                <div className="text-sm text-muted-foreground">Kembalian</div>
                <div className="text-2xl font-semibold">{formatRupiah(change)}</div>
              </div>
              <div className="rounded-2xl border border-border/60 bg-background p-4">
                <div className="text-sm text-muted-foreground">Status</div>
                <div className="text-2xl font-semibold">
                  {Number(checkout.cashReceivedInput || 0) >= getDraftTotal(activeDraft)
                    ? "Siap"
                    : "Kurang"}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {checkout.quickAmounts.map((amount) => (
                <Button
                  key={amount.id}
                  variant="outline"
                  size="lg"
                  className="rounded-full"
                  onClick={() => applyQuickCashAmount(amount.amount)}
                >
                  {amount.label}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4 rounded-[28px] border border-border/60 bg-muted/20 p-4">
            <Keypad onKeyPress={appendCheckoutCashKey} />
            <div className="flex gap-3">
              <Button variant="outline" size="lg" className="flex-1" onClick={closeCheckout}>
                Kembali
              </Button>
              <Button
                size="lg"
                className="flex-1"
                disabled={Number(checkout.cashReceivedInput || 0) < getDraftTotal(activeDraft)}
                onClick={completeCheckout}
              >
                Selesaikan
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
