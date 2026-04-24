"use client";

import { CashierShell } from "@/features/cashier/components/cashier-shell";
import { CashierStoreProvider } from "@/features/cashier/store/use-cashier-store";

export function CashierApp() {
  return (
    <CashierStoreProvider>
      <CashierShell />
    </CashierStoreProvider>
  );
}
