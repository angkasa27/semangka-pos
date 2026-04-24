"use client";

import { Grid2x2Icon, SearchIcon } from "lucide-react";
import { formatRupiah } from "@/features/cashier/format";
import {
  getCatalogItemAriaLabel,
  useCashierStore,
} from "@/features/cashier/store/use-cashier-store";
import { cn } from "@/lib/utils";
import styles from "@/features/cashier/components/cashier-screen.module.css";

export function ItemCatalogPanel() {
  const filterLevels = useCashierStore((state) => state.filterLevels);
  const visibleCatalogItems = useCashierStore((state) => state.visibleCatalogItems);
  const selectedItemId = useCashierStore((state) => state.selectedItemId);
  const selectFilterOption = useCashierStore((state) => state.selectFilterOption);
  const selectCatalogItem = useCashierStore((state) => state.selectCatalogItem);

  return (
    <section className={cn(styles.panel, styles.catalogPanel)}>
      <div className={styles.catalogNav}>
        <div className={styles.catalogTopbar}>
          <div className={styles.panelHeader}>
            <span className={styles.headerIcon}>
              <Grid2x2Icon />
            </span>
            <div className={styles.headerCopy}>
              <strong>Pilih Barang</strong>
              <span>Jelajahi kategori atau pilih langsung.</span>
            </div>
          </div>
          <div className={styles.searchGhost}>
            <SearchIcon />
            Cari barang
          </div>
        </div>

        {filterLevels.map((level, index) => {
          const pillClass = index === 0 ? styles.filterPill : styles.subfilterPill;
          const activeClass = index === 0 ? styles.filterPillActive : styles.subfilterPillActive;

          return (
            <div
              key={level.id}
              className={index === 0 ? styles.filterRow : styles.subfilterRow}
            >
              {level.allLabel ? (
                <button
                  type="button"
                  className={cn(pillClass, !level.selectedId && activeClass)}
                  aria-label={level.allLabel}
                  onClick={() => selectFilterOption(index, null)}
                >
                  {level.allLabel}
                </button>
              ) : null}
              {level.options.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={cn(pillClass, option.id === level.selectedId && activeClass)}
                  aria-label={option.label}
                  onClick={() => selectFilterOption(index, option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          );
        })}
      </div>

      <div className={styles.catalogGrid}>
        {visibleCatalogItems.map((item) => {
          const selected = item.id === selectedItemId;

          return (
            <button
              key={item.id}
              type="button"
              className={cn(styles.fruitCard, selected && styles.fruitCardSelected)}
              aria-label={getCatalogItemAriaLabel(item)}
              onClick={() => selectCatalogItem(item.id)}
            >
              <div className={cn(styles.fruitVisual, styles[item.imageTone as keyof typeof styles])}>
                <span className={styles.fruitIcon}>{item.imageEmoji}</span>
              </div>
              <div className={styles.fruitCopy}>
                <strong>{item.name}</strong>
                <span className={styles.queuePrice}>{formatRupiah(item.pricePerKg)}/kg</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
