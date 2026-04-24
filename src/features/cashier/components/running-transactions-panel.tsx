"use client";

import { ArrowRightIcon, ClipboardIcon, CreditCardIcon, Trash2Icon } from "lucide-react";
import { formatRupiah, formatWeight } from "@/features/cashier/format";
import {
  getActiveDraft,
  getDraftTotal,
  useCashierStore,
} from "@/features/cashier/store/use-cashier-store";
import { cn } from "@/lib/utils";
import styles from "@/features/cashier/components/cashier-screen.module.css";

export function RunningTransactionsPanel() {
  const drafts = useCashierStore((state) => state.drafts);
  const activeDraftId = useCashierStore((state) => state.activeDraftId);
  const selectDraft = useCashierStore((state) => state.selectDraft);
  const parkActiveDraft = useCashierStore((state) => state.parkActiveDraft);
  const removeDraftLineItem = useCashierStore((state) => state.removeDraftLineItem);
  const openCheckout = useCashierStore((state) => state.openCheckout);
  const activeDraft = useCashierStore((state) => getActiveDraft(state));

  return (
    <section className={cn(styles.panel, styles.queuePanel)}>
      <div className={styles.panelHeader}>
        <span className={styles.headerIcon}>
          <ClipboardIcon />
        </span>
        <div className={styles.headerCopy}>
          <strong>Transaksi Berjalan</strong>
          <span>Pilih draft aktif dan lanjutkan transaksi.</span>
        </div>
      </div>

      <div className={styles.slotTabs}>
        {drafts.map((draft, index) => (
          <button
            key={draft.id}
            type="button"
            className={cn(styles.slotTab, draft.id === activeDraftId && styles.slotTabActive)}
            aria-label={`Slot ${index + 1}, ${draft.itemTypeCount} jenis`}
            onClick={() => selectDraft(draft.id)}
          >
            {index + 1}
          </button>
        ))}
      </div>

      <div className={styles.queueList}>
        {activeDraft?.items.length ? (
          activeDraft.items.map((item) => (
            <article key={item.id} className={styles.queueItem}>
              <div className={styles.queueCopy}>
                <div className={styles.queueMainline}>
                  <strong>{item.displayNameSnapshot}</strong>
                  <span className={styles.queuePrice}>{formatRupiah(item.subtotal)}</span>
                </div>
                <span className={styles.queueWeight}>{formatWeight(item.weightKg)}</span>
              </div>
              <button
                type="button"
                className={styles.queueDelete}
                aria-label={`Hapus ${item.displayNameSnapshot}`}
                onClick={() => removeDraftLineItem(item.id)}
              >
                <Trash2Icon />
              </button>
            </article>
          ))
        ) : (
          <div className={styles.queueEmpty}>
            Draft kosong. Pilih item dari panel tengah untuk mulai transaksi.
          </div>
        )}
      </div>

      <div className={styles.queueFooter}>
        <div className={styles.queueTotal}>
          <span>Total sementara</span>
          <strong>{formatRupiah(getDraftTotal(activeDraft))}</strong>
        </div>
        <div className={styles.queueActions}>
          <button type="button" className={styles.ghostButton} onClick={parkActiveDraft}>
            <ArrowRightIcon />
            Simpan
          </button>
          <button
            type="button"
            className={
              activeDraft?.items.length ? styles.solidButton : styles.disabledButton
            }
            disabled={!activeDraft || activeDraft.items.length === 0}
            onClick={openCheckout}
          >
            <CreditCardIcon />
            Checkout
          </button>
        </div>
      </div>
    </section>
  );
}
