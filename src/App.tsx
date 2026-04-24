import { FormEvent, useEffect, useMemo, useState } from "react";
import { formatCurrency, formatDateTime, formatWeight, getTodayDateKey } from "./lib/format";
import {
  CompletedSale,
  PosState,
  SaleDraft,
  addDraftItem,
  createDraft,
  createSeedState,
  finalizeSale,
  getDailyReport,
  parkDraft,
  quickAddDisplay,
  removeDraftItem,
  setActiveDraft,
  setDisplayPrice,
  updateDisplay,
  upsertFruit
} from "./lib/pos-store";

type TabId = "cashier" | "classic" | "displays" | "fruits" | "reports";

type Notice = {
  kind: "success" | "error";
  text: string;
};

const STORAGE_KEY = "fruit-pos-state-v1";
const PARK_COLORS = ["amber", "mango", "lime", "ocean", "rose", "plum", "cocoa", "sky", "mint", "sand"];

function Icon({
  name,
  className
}: {
  name: "grid" | "store" | "box" | "leaf" | "chart" | "cart" | "clock" | "wallet" | "tag" | "plus" | "spark";
  className?: string;
}) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const
  };

  return (
    <svg className={className ?? "icon"} viewBox="0 0 24 24" aria-hidden="true">
      {name === "grid" ? (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1.5" {...common} />
          <rect x="14" y="3" width="7" height="7" rx="1.5" {...common} />
          <rect x="3" y="14" width="7" height="7" rx="1.5" {...common} />
          <rect x="14" y="14" width="7" height="7" rx="1.5" {...common} />
        </>
      ) : null}
      {name === "store" ? (
        <>
          <path d="M4 10h16" {...common} />
          <path d="M6 10v9h12v-9" {...common} />
          <path d="M4 10l1.5-5h13L20 10" {...common} />
          <path d="M9 19v-4h6v4" {...common} />
        </>
      ) : null}
      {name === "box" ? (
        <>
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z" {...common} />
          <path d="M12 12l8-4.5" {...common} />
          <path d="M12 12v9" {...common} />
          <path d="M12 12L4 7.5" {...common} />
        </>
      ) : null}
      {name === "leaf" ? (
        <>
          <path d="M19 4c-7 0-12 5-12 12 0 2 1 4 3 4 7 0 12-5 12-12 0-2-1-4-3-4Z" {...common} />
          <path d="M8 16c2-3 5-5 9-7" {...common} />
        </>
      ) : null}
      {name === "chart" ? (
        <>
          <path d="M4 19h16" {...common} />
          <path d="M7 16v-5" {...common} />
          <path d="M12 16V8" {...common} />
          <path d="M17 16v-9" {...common} />
        </>
      ) : null}
      {name === "cart" ? (
        <>
          <circle cx="9" cy="19" r="1.5" {...common} />
          <circle cx="18" cy="19" r="1.5" {...common} />
          <path d="M3 5h2l2.4 9h10.9L21 8H7.4" {...common} />
        </>
      ) : null}
      {name === "clock" ? (
        <>
          <circle cx="12" cy="12" r="8" {...common} />
          <path d="M12 8v5l3 2" {...common} />
        </>
      ) : null}
      {name === "wallet" ? (
        <>
          <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 16.5v-9Z" {...common} />
          <path d="M4 9h16" {...common} />
          <circle cx="16.5" cy="14" r="1" fill="currentColor" />
        </>
      ) : null}
      {name === "tag" ? (
        <>
          <path d="M11 4H5v6l8 8 6-6-8-8Z" {...common} />
          <circle cx="7.5" cy="7.5" r="1" fill="currentColor" />
        </>
      ) : null}
      {name === "plus" ? (
        <>
          <path d="M12 5v14" {...common} />
          <path d="M5 12h14" {...common} />
        </>
      ) : null}
      {name === "spark" ? (
        <>
          <path d="m12 3 1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3Z" {...common} />
        </>
      ) : null}
    </svg>
  );
}

function loadState(): PosState {
  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return createSeedState();
  }

  try {
    return JSON.parse(raw) as PosState;
  } catch {
    return createSeedState();
  }
}

function getDisplayTone(color: string | null): string {
  return color ?? "earth";
}

function getDraftLabel(draft: SaleDraft): string {
  const time = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(draft.updatedAt));
  return `${draft.items.length} item · ${time}`;
}

function AppHeader({
  tab,
  setTab,
  reportGross,
  parkedCount
}: {
  tab: TabId;
  setTab: (tab: TabId) => void;
  reportGross: number;
  parkedCount: number;
}) {
  const tabs: Array<{ id: TabId; label: string }> = [
    { id: "cashier", label: "Kasir" },
    { id: "classic", label: "POS Classic" },
    { id: "displays", label: "Display" },
    { id: "fruits", label: "Buah" },
    { id: "reports", label: "Laporan" }
  ];
  const tabIcons: Record<TabId, Parameters<typeof Icon>[0]["name"]> = {
    cashier: "grid",
    classic: "store",
    displays: "box",
    fruits: "leaf",
    reports: "chart"
  };

  return (
    <header className="shell-header">
      <div>
        <p className="eyebrow">POS Toko Buah</p>
        <h1>Kasir multi-pelanggan dengan harga super dinamis.</h1>
      </div>
      <div className="header-stats">
        <div>
          <span>Omzet hari ini</span>
          <strong>{formatCurrency(reportGross)}</strong>
        </div>
        <div>
          <span>Transaksi parkir</span>
          <strong>{parkedCount}</strong>
        </div>
      </div>
      <nav className="tab-row" aria-label="Main navigation">
        {tabs.map((entry) => (
          <button
            key={entry.id}
            className={entry.id === tab ? "tab-button is-active" : "tab-button"}
            onClick={() => setTab(entry.id)}
            type="button"
          >
            <Icon name={tabIcons[entry.id]} className="tab-icon" />
            {entry.label}
          </button>
        ))}
      </nav>
    </header>
  );
}

export default function App() {
  const [tab, setTab] = useState<TabId>("cashier");
  const [state, setState] = useState<PosState>(loadState);
  const [selectedDisplayId, setSelectedDisplayId] = useState<string | null>(null);
  const [weightKg, setWeightKg] = useState("0.5");
  const [cashReceived, setCashReceived] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [quickPrice, setQuickPrice] = useState("");
  const [newFruitName, setNewFruitName] = useState("");
  const [newFruitCode, setNewFruitCode] = useState("");
  const [newDisplayName, setNewDisplayName] = useState("");
  const [newDisplayStockNote, setNewDisplayStockNote] = useState("");
  const [newDisplayPrice, setNewDisplayPrice] = useState("");
  const [newDisplayFruitId, setNewDisplayFruitId] = useState("");
  const [receiptId, setReceiptId] = useState<string | null>(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (!notice) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setNotice(null), 2400);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    const selected = state.displays.find((display) => display.id === selectedDisplayId);
    if (selected) {
      setQuickPrice(String(selected.pricePerKg));
      return;
    }

    if (state.displays[0]) {
      setSelectedDisplayId(state.displays[0].id);
      setQuickPrice(String(state.displays[0].pricePerKg));
    }
  }, [selectedDisplayId, state.displays]);

  useEffect(() => {
    if (!newDisplayFruitId && state.fruits[0]) {
      setNewDisplayFruitId(state.fruits[0].id);
    }
  }, [newDisplayFruitId, state.fruits]);

  useEffect(() => {
    if (!receiptId) {
      return;
    }

    const timeout = window.setTimeout(() => window.print(), 150);
    return () => window.clearTimeout(timeout);
  }, [receiptId]);

  const activeDraft = state.drafts.find((draft) => draft.id === state.activeDraftId) ?? null;
  const parkedDrafts = useMemo(
    () => state.drafts.filter((draft) => draft.status === "parked").sort((left, right) => right.updatedAt.localeCompare(left.updatedAt)),
    [state.drafts]
  );
  const activeDisplays = useMemo(
    () => state.displays.filter((display) => display.isActive).sort((left, right) => left.name.localeCompare(right.name)),
    [state.displays]
  );
  const classicHighlights = useMemo(
    () =>
      [...activeDisplays]
        .sort((left, right) => right.pricePerKg - left.pricePerKg)
        .slice(0, 4),
    [activeDisplays]
  );
  const report = useMemo(() => getDailyReport(state, getTodayDateKey()), [state]);
  const selectedDisplay = state.displays.find((display) => display.id === selectedDisplayId) ?? null;
  const latestReceipt = receiptId ? state.completedSales.find((sale) => sale.id === receiptId) ?? null : null;

  function ensureDraft(): string {
    if (state.activeDraftId) {
      return state.activeDraftId;
    }

    const next = createDraft(state);
    setState(next);
    return next.activeDraftId!;
  }

  function handleAddItem() {
    if (!selectedDisplay) {
      setNotice({ kind: "error", text: "Pilih display buah terlebih dahulu." });
      return;
    }

    const parsedWeight = Number(weightKg.replace(",", "."));
    if (Number.isNaN(parsedWeight) || parsedWeight <= 0) {
      setNotice({ kind: "error", text: "Berat harus lebih dari 0 kg." });
      return;
    }

    const workingState = state.activeDraftId ? state : createDraft(state);
    const draftId = workingState.activeDraftId ?? ensureDraft();
    const next = addDraftItem(workingState, {
      draftId,
      displayId: selectedDisplay.id,
      weightKg: parsedWeight
    });
    setState(next);
    setNotice({ kind: "success", text: `${selectedDisplay.name} masuk ke transaksi.` });
  }

  function handleParkDraft(color: string) {
    if (!activeDraft || activeDraft.items.length === 0) {
      setNotice({ kind: "error", text: "Tidak ada transaksi aktif untuk diparkir." });
      return;
    }

    setState(parkDraft(state, activeDraft.id, color));
    setNotice({ kind: "success", text: "Transaksi diparkir ke kartu warna." });
  }

  function handleCheckout() {
    if (!activeDraft || activeDraft.items.length === 0) {
      setNotice({ kind: "error", text: "Tambahkan item sebelum checkout." });
      return;
    }

    const paid = Number(cashReceived.replace(/[^\d]/g, ""));
    if (Number.isNaN(paid) || paid < activeDraft.total) {
      setNotice({ kind: "error", text: "Uang tunai kurang dari total transaksi." });
      return;
    }

    const next = finalizeSale(state, activeDraft.id, paid);
    const createdSale = next.completedSales[next.completedSales.length - 1];

    setState(next);
    setCashReceived("");
    setReceiptId(createdSale.id);
    setNotice({ kind: "success", text: `Checkout selesai. Struk ${createdSale.receiptNumber} siap dicetak.` });
  }

  function handleCreateFruit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newFruitName.trim()) {
      setNotice({ kind: "error", text: "Nama buah wajib diisi." });
      return;
    }

    const fruitId = `fruit-${newFruitName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    setState(
      upsertFruit(state, {
        id: fruitId,
        name: newFruitName.trim(),
        code: newFruitCode.trim() || undefined,
        isActive: true
      })
    );
    setNewFruitName("");
    setNewFruitCode("");
    setNewDisplayFruitId(fruitId);
    setNotice({ kind: "success", text: "Buah master ditambahkan." });
  }

  function handleCreateDisplay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(newDisplayPrice.replace(/[^\d]/g, ""));

    if (!newDisplayFruitId || !newDisplayName.trim() || !newDisplayStockNote.trim() || Number.isNaN(price) || price <= 0) {
      setNotice({ kind: "error", text: "Lengkapi data display dan harga." });
      return;
    }

    setState(
      quickAddDisplay(state, {
        fruitId: newDisplayFruitId,
        name: newDisplayName.trim(),
        stockNote: newDisplayStockNote.trim(),
        pricePerKg: price
      })
    );
    setNewDisplayName("");
    setNewDisplayStockNote("");
    setNewDisplayPrice("");
    setNotice({ kind: "success", text: "Display aktif baru ditambahkan." });
  }

  function handleQuickPriceSave() {
    if (!selectedDisplay) {
      return;
    }

    const price = Number(quickPrice.replace(/[^\d]/g, ""));
    if (Number.isNaN(price) || price <= 0) {
      setNotice({ kind: "error", text: "Harga aktif harus valid." });
      return;
    }

    setState(setDisplayPrice(state, selectedDisplay.id, price));
    setNotice({ kind: "success", text: `Harga ${selectedDisplay.name} diperbarui.` });
  }

  function toggleDisplay(displayId: string, isActive: boolean) {
    setState(updateDisplay(state, displayId, { isActive }));
  }

  return (
    <div className="app-shell">
      <div className="hero-glow" />
      <AppHeader tab={tab} setTab={setTab} reportGross={report.overview.grossSales} parkedCount={parkedDrafts.length} />
      {notice ? <div className={`notice notice-${notice.kind}`}>{notice.text}</div> : null}

      {tab === "cashier" ? (
        <main className="cashier-layout">
          <section className="panel displays-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Display aktif</p>
                <h2>Pilih rak yang sedang dijual.</h2>
              </div>
              <span className="badge">{activeDisplays.length} display</span>
            </div>

            <div className="display-grid">
              {activeDisplays.map((display) => {
                const fruit = state.fruits.find((entry) => entry.id === display.fruitId);
                const isSelected = display.id === selectedDisplayId;

                return (
                  <button
                    key={display.id}
                    type="button"
                    className={isSelected ? "display-card is-selected" : "display-card"}
                    onClick={() => setSelectedDisplayId(display.id)}
                  >
                    <span className="display-fruit">{fruit?.name ?? "Buah"}</span>
                    <strong>{display.name}</strong>
                    <span>{display.stockNote}</span>
                    <em>{formatCurrency(display.pricePerKg)}/kg</em>
                  </button>
                );
              })}
            </div>

            <div className="selected-display">
              <div>
                <p className="eyebrow">Input timbang</p>
                <h3>{selectedDisplay?.name ?? "Pilih display"}</h3>
                <p>{selectedDisplay?.stockNote ?? "Belum ada display terpilih"}</p>
              </div>
              <div className="inline-form">
                <label>
                  Berat (kg)
                  <input value={weightKg} onChange={(event) => setWeightKg(event.target.value)} inputMode="decimal" />
                </label>
                <label>
                  Harga aktif
                  <input value={quickPrice} onChange={(event) => setQuickPrice(event.target.value)} inputMode="numeric" />
                </label>
                <button className="secondary-button" type="button" onClick={handleQuickPriceSave}>
                  Simpan harga
                </button>
                <button className="primary-button" type="button" onClick={handleAddItem}>
                  Tambah ke transaksi
                </button>
              </div>
            </div>
          </section>

          <section className="panel draft-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Draft aktif</p>
                <h2>{activeDraft ? "Transaksi sedang berjalan" : "Belum ada transaksi aktif"}</h2>
              </div>
              <button className="ghost-button" type="button" onClick={() => setState(createDraft(state))}>
                Draft baru
              </button>
            </div>

            {activeDraft ? (
              <>
                <ul className="draft-items">
                  {activeDraft.items.map((item) => (
                    <li key={item.id}>
                      <div>
                        <strong>{item.displayName}</strong>
                        <span>
                          {formatWeight(item.weightKg)} · {formatCurrency(item.pricePerKg)}/kg
                        </span>
                      </div>
                      <div className="draft-item-actions">
                        <strong>{formatCurrency(item.subtotal)}</strong>
                        <button type="button" onClick={() => setState(removeDraftItem(state, activeDraft.id, item.id))}>
                          Hapus
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                {activeDraft.items.length === 0 ? <p className="empty-state">Belum ada item. Pilih display lalu tambah berat.</p> : null}

                <div className="park-strip">
                  <span>Parkir warna</span>
                  <div className="park-colors">
                    {PARK_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        aria-label={`Parkir warna ${color}`}
                        className={`color-chip tone-${color}`}
                        onClick={() => handleParkDraft(color)}
                      />
                    ))}
                  </div>
                </div>

                <div className="checkout-box">
                  <div>
                    <p>Total transaksi</p>
                    <strong>{formatCurrency(activeDraft.total)}</strong>
                  </div>
                  <label>
                    Uang tunai
                    <input value={cashReceived} onChange={(event) => setCashReceived(event.target.value)} inputMode="numeric" />
                  </label>
                  <button className="primary-button" type="button" onClick={handleCheckout}>
                    Bayar & cetak
                  </button>
                </div>
              </>
            ) : (
              <div className="empty-state">Buat draft baru atau buka transaksi parkir untuk mulai melayani pelanggan.</div>
            )}
          </section>

          <section className="panel parked-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Transaksi parkir</p>
                <h2>Pilih kartu saat pelanggan kembali.</h2>
              </div>
              <span className="badge">{parkedDrafts.length} terbuka</span>
            </div>

            <div className="parked-grid">
              {parkedDrafts.map((draft) => (
                <button
                  key={draft.id}
                  type="button"
                  className={`parked-card tone-${getDisplayTone(draft.color)}`}
                  onClick={() => setState(setActiveDraft(state, draft.id))}
                >
                  <span className="parked-meta">{getDraftLabel(draft)}</span>
                  <strong>{formatCurrency(draft.total)}</strong>
                  <span>Terakhir aktif {formatDateTime(draft.updatedAt)}</span>
                </button>
              ))}
            </div>
          </section>
        </main>
      ) : null}

      {tab === "classic" ? (
        <main className="classic-layout">
          <section className="panel classic-menu-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Katalog kasir</p>
                <h2>Display aktif yang siap dijual.</h2>
              </div>
              <span className="badge">{activeDisplays.length} item</span>
            </div>

            <div className="classic-toolbar">
              <div className="classic-chip">
                <Icon name="spark" className="small-icon" />
                Favorit hari ini
              </div>
              <div className="classic-chip subtle">
                <Icon name="tag" className="small-icon" />
                Harga live
              </div>
            </div>

            <div className="classic-grid">
              {activeDisplays.map((display) => {
                const fruit = state.fruits.find((entry) => entry.id === display.fruitId);
                const isSelected = display.id === selectedDisplayId;

                return (
                  <button
                    key={display.id}
                    type="button"
                    className={isSelected ? "classic-product is-selected" : "classic-product"}
                    onClick={() => setSelectedDisplayId(display.id)}
                  >
                    <div className="classic-product-top">
                      <span className="product-badge">{fruit?.code ?? "BHG"}</span>
                      <Icon name="tag" className="small-icon" />
                    </div>
                    <strong>{display.name}</strong>
                    <span>{fruit?.name ?? "Buah"} · {display.stockNote}</span>
                    <em>{formatCurrency(display.pricePerKg)}/kg</em>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="panel classic-ticket-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Tiket transaksi</p>
                <h2>{activeDraft ? "Pesanan aktif" : "Belum ada pesanan"}</h2>
              </div>
              <button className="ghost-button icon-button" type="button" onClick={() => setState(createDraft(state))}>
                <Icon name="plus" className="small-icon" />
                Draft baru
              </button>
            </div>

            <div className="classic-selected">
              <div>
                <span className="eyebrow">Display terpilih</span>
                <strong>{selectedDisplay?.name ?? "Pilih display"}</strong>
                <p>{selectedDisplay ? `${selectedDisplay.stockNote} · ${formatCurrency(selectedDisplay.pricePerKg)}/kg` : "Belum ada buah dipilih"}</p>
              </div>
              <Icon name="cart" className="section-icon" />
            </div>

            <div className="classic-input-row">
              <label>
                Berat (kg)
                <input value={weightKg} onChange={(event) => setWeightKg(event.target.value)} inputMode="decimal" />
              </label>
              <label>
                Harga aktif
                <input value={quickPrice} onChange={(event) => setQuickPrice(event.target.value)} inputMode="numeric" />
              </label>
            </div>

            <div className="classic-action-row">
              <button className="secondary-button icon-button" type="button" onClick={handleQuickPriceSave}>
                <Icon name="tag" className="small-icon" />
                Ubah harga
              </button>
              <button className="primary-button icon-button" type="button" onClick={handleAddItem}>
                <Icon name="plus" className="small-icon" />
                Tambah item
              </button>
            </div>

            {activeDraft && activeDraft.items.length > 0 ? (
              <ul className="classic-ticket-list">
                {activeDraft.items.map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>{item.displayName}</strong>
                      <span>
                        {formatWeight(item.weightKg)} · {formatCurrency(item.pricePerKg)}/kg
                      </span>
                    </div>
                    <div className="draft-item-actions">
                      <strong>{formatCurrency(item.subtotal)}</strong>
                      <button type="button" onClick={() => setState(removeDraftItem(state, activeDraft.id, item.id))}>
                        Hapus
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="classic-empty">
                <Icon name="cart" className="section-icon muted-icon" />
                <p>Pilih display di kiri, lalu tambahkan hasil timbang ke tiket transaksi.</p>
              </div>
            )}
          </section>

          <section className="panel classic-side-panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Aksi cepat</p>
                <h2>Ringkas, fokus, dan mudah dipindai.</h2>
              </div>
            </div>

            <div className="classic-summary-stack">
              <div className="classic-summary-card">
                <div>
                  <span>Total aktif</span>
                  <strong>{formatCurrency(activeDraft?.total ?? 0)}</strong>
                </div>
                <Icon name="wallet" className="section-icon" />
              </div>

              <div className="classic-summary-card subtle-card">
                <div>
                  <span>Transaksi parkir</span>
                  <strong>{parkedDrafts.length}</strong>
                </div>
                <Icon name="clock" className="section-icon" />
              </div>
            </div>

            <label className="classic-payment">
              Uang tunai
              <input value={cashReceived} onChange={(event) => setCashReceived(event.target.value)} inputMode="numeric" />
            </label>

            <button className="primary-button icon-button full-width" type="button" onClick={handleCheckout}>
              <Icon name="wallet" className="small-icon" />
              Bayar & cetak struk
            </button>

            <div className="classic-park-box">
              <div className="classic-park-header">
                <span>Parkir transaksi</span>
                <Icon name="clock" className="small-icon" />
              </div>
              <div className="park-colors">
                {PARK_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={`Parkir warna ${color}`}
                    className={`color-chip tone-${color}`}
                    onClick={() => handleParkDraft(color)}
                  />
                ))}
              </div>
            </div>

            <div className="classic-queue">
              <div className="classic-queue-header">
                <span>Transaksi parkir terbaru</span>
                <button className="ghost-button compact-button" type="button" onClick={() => setTab("cashier")}>
                  Buka semua
                </button>
              </div>
              {parkedDrafts.slice(0, 4).map((draft) => (
                <button
                  key={draft.id}
                  type="button"
                  className={`classic-queue-item tone-${getDisplayTone(draft.color)}`}
                  onClick={() => setState(setActiveDraft(state, draft.id))}
                >
                  <div>
                    <strong>{formatCurrency(draft.total)}</strong>
                    <span>{draft.items.length} item</span>
                  </div>
                  <span>{formatDateTime(draft.updatedAt)}</span>
                </button>
              ))}
              {parkedDrafts.length === 0 ? <p className="empty-state">Belum ada transaksi parkir.</p> : null}
            </div>

            <div className="classic-insights">
              <div className="classic-queue-header">
                <span>Highlight display</span>
                <Icon name="spark" className="small-icon" />
              </div>
              {classicHighlights.map((display) => (
                <div className="insight-row" key={display.id}>
                  <div>
                    <strong>{display.name}</strong>
                    <span>{display.stockNote}</span>
                  </div>
                  <em>{formatCurrency(display.pricePerKg)}</em>
                </div>
              ))}
            </div>
          </section>
        </main>
      ) : null}

      {tab === "displays" ? (
        <main className="management-layout">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Display management</p>
                <h2>Setup harian dan ubah harga super cepat.</h2>
              </div>
            </div>

            <form className="stack-form" onSubmit={handleCreateDisplay}>
              <label>
                Buah
                <select value={newDisplayFruitId} onChange={(event) => setNewDisplayFruitId(event.target.value)}>
                  {state.fruits.filter((fruit) => fruit.isActive).map((fruit) => (
                    <option key={fruit.id} value={fruit.id}>
                      {fruit.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Nama display
                <input value={newDisplayName} onChange={(event) => setNewDisplayName(event.target.value)} placeholder="Contoh: Salak Rak A" />
              </label>
              <label>
                Catatan stok
                <input value={newDisplayStockNote} onChange={(event) => setNewDisplayStockNote(event.target.value)} placeholder="Contoh: stok lama" />
              </label>
              <label>
                Harga aktif / kg
                <input value={newDisplayPrice} onChange={(event) => setNewDisplayPrice(event.target.value)} inputMode="numeric" />
              </label>
              <button className="primary-button" type="submit">
                Tambah display aktif
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Semua display</p>
                <h2>Aktif/nonaktif dan revisi harga dari daftar.</h2>
              </div>
            </div>

            <div className="table-stack">
              {state.displays.map((display) => {
                const fruit = state.fruits.find((entry) => entry.id === display.fruitId);
                return (
                  <div key={display.id} className="table-row">
                    <div>
                      <strong>{display.name}</strong>
                      <span>
                        {fruit?.name} · {display.stockNote}
                      </span>
                    </div>
                    <div className="table-actions">
                      <input
                        value={display.pricePerKg}
                        inputMode="numeric"
                        onChange={(event) => {
                          const value = Number(event.target.value.replace(/[^\d]/g, ""));
                          if (!Number.isNaN(value) && value > 0) {
                            setState(setDisplayPrice(state, display.id, value));
                          }
                        }}
                      />
                      <label className="switch">
                        <input
                          checked={display.isActive}
                          onChange={(event) => toggleDisplay(display.id, event.target.checked)}
                          type="checkbox"
                        />
                        <span>{display.isActive ? "Aktif" : "Nonaktif"}</span>
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      ) : null}

      {tab === "fruits" ? (
        <main className="management-layout">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Master buah</p>
                <h2>Tambah buah dasar tanpa mengikat harga tetap.</h2>
              </div>
            </div>

            <form className="stack-form" onSubmit={handleCreateFruit}>
              <label>
                Nama buah
                <input value={newFruitName} onChange={(event) => setNewFruitName(event.target.value)} placeholder="Contoh: Naga Merah" />
              </label>
              <label>
                Singkatan / kode
                <input value={newFruitCode} onChange={(event) => setNewFruitCode(event.target.value)} placeholder="Contoh: NGR" />
              </label>
              <button className="primary-button" type="submit">
                Tambah buah
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Daftar buah</p>
                <h2>Master reference untuk display aktif.</h2>
              </div>
            </div>
            <div className="table-stack">
              {state.fruits.map((fruit) => (
                <div className="table-row" key={fruit.id}>
                  <div>
                    <strong>{fruit.name}</strong>
                    <span>{fruit.code ?? "Tanpa kode"}</span>
                  </div>
                  <label className="switch">
                    <input
                      checked={fruit.isActive}
                      onChange={(event) =>
                        setState(
                          upsertFruit(state, {
                            ...fruit,
                            isActive: event.target.checked
                          })
                        )
                      }
                      type="checkbox"
                    />
                    <span>{fruit.isActive ? "Aktif" : "Nonaktif"}</span>
                  </label>
                </div>
              ))}
            </div>
          </section>
        </main>
      ) : null}

      {tab === "reports" ? (
        <main className="management-layout">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Ringkasan harian</p>
                <h2>Penjualan yang sudah checkout hari ini.</h2>
              </div>
            </div>

            <div className="report-overview">
              <div>
                <span>Total omzet</span>
                <strong>{formatCurrency(report.overview.grossSales)}</strong>
              </div>
              <div>
                <span>Transaksi selesai</span>
                <strong>{report.overview.completedSales}</strong>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Per buah</p>
                <h2>Buah mana paling laku hari ini.</h2>
              </div>
            </div>
            <div className="table-stack">
              {report.byFruit.map((entry) => (
                <div className="table-row" key={entry.fruitId}>
                  <div>
                    <strong>{entry.fruitName}</strong>
                    <span>
                      {entry.itemCount} item · {formatWeight(entry.quantityKg)}
                    </span>
                  </div>
                  <strong>{formatCurrency(entry.grossSales)}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <p className="eyebrow">Per display</p>
                <h2>Bandingkan stok lama vs baru lewat rak aktif.</h2>
              </div>
            </div>
            <div className="table-stack">
              {report.byDisplay.map((entry) => (
                <div className="table-row" key={entry.displayId}>
                  <div>
                    <strong>{entry.displayName}</strong>
                    <span>
                      {entry.stockNote} · {entry.itemCount} item · {formatWeight(entry.quantityKg)}
                    </span>
                  </div>
                  <strong>{formatCurrency(entry.grossSales)}</strong>
                </div>
              ))}
            </div>
          </section>
        </main>
      ) : null}

      <ReceiptPrint sale={latestReceipt} />
    </div>
  );
}

function ReceiptPrint({ sale }: { sale: CompletedSale | null }) {
  if (!sale) {
    return null;
  }

  return (
    <aside className="print-receipt">
      <h2>POS Toko Buah</h2>
      <p>{sale.receiptNumber}</p>
      <p>{formatDateTime(sale.completedAt)}</p>
      <hr />
      <ul>
        {sale.items.map((item) => (
          <li key={item.id}>
            <span>{item.displayName}</span>
            <span>
              {formatWeight(item.weightKg)} x {formatCurrency(item.pricePerKg)}
            </span>
            <strong>{formatCurrency(item.subtotal)}</strong>
          </li>
        ))}
      </ul>
      <hr />
      <p>Total: {formatCurrency(sale.total)}</p>
      <p>Tunai: {formatCurrency(sale.amountPaid)}</p>
      <p>Kembalian: {formatCurrency(sale.changeDue)}</p>
    </aside>
  );
}
