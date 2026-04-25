"use client";

import { CheckoutOverlay } from "@/features/cashier/components/checkout-overlay";
import { ItemCatalogPanel } from "@/features/cashier/components/item-catalog-panel";
import { ItemInputPanel } from "@/features/cashier/components/item-input-panel";
import { PriceEditDrawer } from "@/features/cashier/components/price-edit-drawer";
import { RunningTransactionsPanel } from "@/features/cashier/components/running-transactions-panel";

export function CashierShell() {
  return (
    <>
      <div className="h-screen overflow-x-auto overflow-y-hidden">
        <div className="min-h-screen min-w-[1100px] p-5">
          <div className="grid h-[calc(100vh-40px)] min-h-[760px] grid-cols-[304px_minmax(0,1fr)_236px] gap-4 xl:grid-cols-[320px_minmax(0,1fr)_240px]">
            <div className="min-h-0 min-w-0">
              <RunningTransactionsPanel />
            </div>
            <div className="min-h-0 min-w-0">
              <ItemCatalogPanel />
            </div>
            <div className="min-h-0 min-w-0">
              <ItemInputPanel />
            </div>
          </div>
        </div>
      </div>
      <PriceEditDrawer />
      <CheckoutOverlay />
    </>
  );
}
