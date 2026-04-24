"use client";

import { CheckoutOverlay } from "@/features/cashier/components/checkout-overlay";
import { ItemCatalogPanel } from "@/features/cashier/components/item-catalog-panel";
import { ItemInputPanel } from "@/features/cashier/components/item-input-panel";
import { PriceEditDrawer } from "@/features/cashier/components/price-edit-drawer";
import { RunningTransactionsPanel } from "@/features/cashier/components/running-transactions-panel";
import styles from "@/features/cashier/components/cashier-screen.module.css";

export function CashierShell() {
  return (
    <>
      <div className={styles.viewport}>
        <div className={styles.shell}>
          <div className={styles.frame}>
            <div className={styles.lane}>
              <RunningTransactionsPanel />
            </div>
            <div className={styles.lane}>
              <ItemCatalogPanel />
            </div>
            <div className={styles.lane}>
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
