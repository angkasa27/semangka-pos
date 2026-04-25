"use client";

import { BadgeCheckIcon, BanknoteArrowDownIcon, CoinsIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CashierMetricField } from "@/features/cashier/components/cashier-ui";
import { formatRupiah } from "@/features/cashier/format";
import { CashierKeypad } from "@/features/cashier/components/keypad";
import {
  getActiveDraft,
  getCheckoutChange,
  getDraftTotal,
  useCashierStore,
} from "@/features/cashier/store/use-cashier-store";
import { Button } from "@/components/ui/button";

export function CheckoutOverlay() {
  const checkout = useCashierStore((state) => state.checkout);
  const activeDraft = useCashierStore((state) => getActiveDraft(state));
  const closeCheckout = useCashierStore((state) => state.closeCheckout);
  const applyQuickCashAmount = useCashierStore(
    (state) => state.applyQuickCashAmount,
  );
  const appendCheckoutCashKey = useCashierStore(
    (state) => state.appendCheckoutCashKey,
  );
  const completeCheckout = useCashierStore((state) => state.completeCheckout);
  const change = useCashierStore((state) => getCheckoutChange(state));

  return (
    <Dialog
      open={checkout.open}
      onOpenChange={(open) => !open && closeCheckout()}
    >
      <DialogContent
        className="max-w-4xl rounded-[28px] border-border/85 bg-card/98 p-0 shadow-[0_30px_70px_-36px_rgba(15,23,42,0.42)]"
        showCloseButton={false}
      >
        <DialogHeader className="px-5 pt-5 pb-0 text-left">
          <DialogTitle className="text-[22px] font-semibold tracking-[-0.01em]">
            Checkout Tunai
          </DialogTitle>
          <DialogDescription className="text-[14px] leading-6">
            Selesaikan pembayaran tanpa meninggalkan layar kasir.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 px-5 pb-5 md:grid-cols-[1fr_360px]">
          <div className="flex flex-col gap-4">
            <div className="rounded-[24px] border border-border/85 bg-secondary/55 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
              <div className="mb-3 flex items-center justify-between gap-3">
                <span className="text-sm text-muted-foreground">
                  Total belanja
                </span>
                <Badge variant="secondary">
                  {activeDraft?.itemTypeCount ?? 0} jenis
                </Badge>
              </div>
              <div className="text-[38px] leading-none font-semibold tracking-[-0.03em]">
                {formatRupiah(getDraftTotal(activeDraft))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-[20px] border border-border/85 bg-background/92 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
                <div className="mb-2 flex items-center gap-2 text-[13px] text-muted-foreground">
                  <BanknoteArrowDownIcon className="size-4" />
                  Uang diterima
                </div>
                <div className="text-[24px] font-semibold tracking-[-0.02em]">
                  {formatRupiah(Number(checkout.cashReceivedInput || 0))}
                </div>
              </div>
              <div className="rounded-[20px] border border-border/85 bg-background/92 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
                <div className="mb-2 flex items-center gap-2 text-[13px] text-muted-foreground">
                  <CoinsIcon className="size-4" />
                  Kembalian
                </div>
                <div className="text-[24px] font-semibold tracking-[-0.02em]">
                  {formatRupiah(change)}
                </div>
              </div>
              <div className="rounded-[20px] border border-border/85 bg-background/92 p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
                <div className="mb-2 flex items-center gap-2 text-[13px] text-muted-foreground">
                  <BadgeCheckIcon className="size-4" />
                  Status
                </div>
                <div className="text-[24px] font-semibold tracking-[-0.02em]">
                  {Number(checkout.cashReceivedInput || 0) >=
                  getDraftTotal(activeDraft)
                    ? "Siap"
                    : "Kurang"}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {checkout.quickAmounts.map((amount) => (
                <Button
                  key={amount.id}
                  variant="secondary"
                  className="rounded-full px-4"
                  onClick={() => applyQuickCashAmount(amount.amount)}
                >
                  {amount.label}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-4 rounded-[24px] border border-border/85 bg-secondary/45 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
            <div className="grid gap-2">
              <CashierMetricField
                label="Diterima"
                value={formatRupiah(Number(checkout.cashReceivedInput || 0))}
                active
              />
              <CashierMetricField
                label="Kembalian"
                value={formatRupiah(change)}
              />
            </div>
            <CashierKeypad onKeyPress={appendCheckoutCashKey} />
            <div className="flex gap-3">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={closeCheckout}
              >
                Kembali
              </Button>
              <Button
                className="flex-1"
                disabled={
                  Number(checkout.cashReceivedInput || 0) <
                  getDraftTotal(activeDraft)
                }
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
