export type CatalogItem = {
  id: string;
  name: string;
  pricePerKg: number;
  imageEmoji: string;
  imageTone: string;
  categoryPath: string[];
  stockLabel: string;
};

export type CatalogFilterLevel = {
  id: string;
  title: string;
  allLabel?: string;
  options: Array<{
    id: string;
    label: string;
  }>;
  selectedId: string | null;
};

export type DraftLineItem = {
  id: string;
  displayId: string;
  displayNameSnapshot: string;
  weightKg: number;
  pricePerKgSnapshot: number;
  subtotal: number;
};

export type SaleDraft = {
  id: string;
  label: string;
  status: "active" | "parked";
  items: DraftLineItem[];
  itemTypeCount: number;
};

export type PriceEditorState = {
  open: boolean;
  inputValue: string;
};

export type CheckoutState = {
  open: boolean;
  cashReceivedInput: string;
  quickAmounts: Array<{
    id: string;
    label: string;
    amount: number | "pas";
  }>;
};

export type CashierState = {
  catalogItems: CatalogItem[];
  filterPath: Array<string | null>;
  filterLevels: CatalogFilterLevel[];
  visibleCatalogItems: CatalogItem[];
  drafts: SaleDraft[];
  activeDraftId: string;
  selectedItemId: string | null;
  selectedItem: CatalogItem | null;
  weightInput: string;
  liveSubtotal: number;
  priceEditor: PriceEditorState;
  checkout: CheckoutState;
};

export type CashierActions = {
  selectDraft: (draftId: string) => void;
  parkActiveDraft: () => void;
  createDraft: () => void;
  selectFilterOption: (levelIndex: number, optionId: string | null) => void;
  selectCatalogItem: (itemId: string) => void;
  clearSelectedItem: () => void;
  appendWeightKey: (key: string) => void;
  clearWeightInput: () => void;
  addSelectedItemToDraft: () => void;
  removeDraftLineItem: (itemId: string) => void;
  openPriceEdit: () => void;
  closePriceEdit: () => void;
  appendPriceKey: (key: string) => void;
  submitPriceChange: () => void;
  openCheckout: () => void;
  closeCheckout: () => void;
  applyQuickCashAmount: (amount: number | "pas") => void;
  appendCheckoutCashKey: (key: string) => void;
  completeCheckout: () => void;
};

export type CashierStore = CashierState & CashierActions;
