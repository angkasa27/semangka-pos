"use client";

import { PencilLineIcon, PlusIcon, ScaleIcon } from "lucide-react";
import { Keypad } from "@/features/cashier/components/keypad";
import {
  formatInputWeight,
  formatRupiah,
} from "@/features/cashier/format";
import { useCashierStore } from "@/features/cashier/store/use-cashier-store";
import { cn } from "@/lib/utils";
import styles from "@/features/cashier/components/cashier-screen.module.css";

export function ItemInputPanel() {
  const selectedItem = useCashierStore((state) => state.selectedItem);
  const weightInput = useCashierStore((state) => state.weightInput);
  const liveSubtotal = useCashierStore((state) => state.liveSubtotal);
  const appendWeightKey = useCashierStore((state) => state.appendWeightKey);
  const addSelectedItemToDraft = useCashierStore((state) => state.addSelectedItemToDraft);
  const openPriceEdit = useCashierStore((state) => state.openPriceEdit);
  const disabled = !selectedItem;

  return (
    <section className={cn(styles.panel, styles.inputPanel)}>
      <div className={styles.panelHeader}>
        <span className={styles.headerIcon}>
          <ScaleIcon />
        </span>
        <div className={styles.headerCopy}>
          <strong>Input Barang</strong>
          <span>Atur harga, berat, dan total</span>
        </div>
      </div>

      {selectedItem ? (
        <div className={styles.selectedPanel}>
          <div className={styles.selectedCopy}>
            <strong>{selectedItem.name}</strong>
            <span>{formatRupiah(selectedItem.pricePerKg)}/kg</span>
          </div>
          <div className={cn(styles.selectedVisual, styles[selectedItem.imageTone as keyof typeof styles])}>
            <span className={styles.fruitIcon}>{selectedItem.imageEmoji}</span>
          </div>
        </div>
      ) : (
        <div className={styles.emptySelected}>
          <ScaleIcon />
          <div>
            <strong>Belum ada item dipilih</strong>
            Pilih display dari panel tengah untuk mulai menimbang.
          </div>
        </div>
      )}

      <div className={styles.infoStack}>
        <div className={styles.infoRow}>
          <span>Harga</span>
          <strong>{selectedItem ? formatRupiah(selectedItem.pricePerKg) : formatRupiah(0)}</strong>
          <button
            type="button"
            className={styles.editPriceButton}
            aria-label="Edit harga"
            disabled={disabled}
            onClick={openPriceEdit}
          >
            <PencilLineIcon />
          </button>
        </div>
        <div className={styles.infoRow}>
          <span>Total</span>
          <strong>{formatRupiah(liveSubtotal)}</strong>
        </div>
        <div className={cn(styles.metricBox, styles.metricActive)}>
          <span>Kg</span>
          <strong>{formatInputWeight(weightInput)}</strong>
        </div>
      </div>

      <div className={styles.keypadPanel}>
        <div className={styles.keypadHeading}>
          <span>Input berat</span>
          <small>Tetap fokus di kg</small>
        </div>
        <Keypad
          onKeyPress={appendWeightKey}
          disabled={disabled}
          className={styles.keypadGrid}
          buttonClassName={styles.keypadButton}
        />
      </div>

      <button
        type="button"
        className={cn(
          disabled ? styles.disabledButton : styles.solidButton,
          styles.addButton,
        )}
        disabled={disabled}
        onClick={addSelectedItemToDraft}
      >
        <PlusIcon />
        Tambah
      </button>
    </section>
  );
}
