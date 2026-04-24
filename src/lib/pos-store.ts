export type Fruit = {
  id: string;
  name: string;
  code?: string;
  isActive: boolean;
};

export type Display = {
  id: string;
  fruitId: string;
  name: string;
  stockNote: string;
  pricePerKg: number;
  isActive: boolean;
  updatedAt: string;
};

export type DraftStatus = "active" | "parked";

export type SaleItem = {
  id: string;
  displayId: string;
  fruitId: string;
  fruitName: string;
  displayName: string;
  stockNote: string;
  weightKg: number;
  pricePerKg: number;
  subtotal: number;
  createdAt: string;
};

export type SaleDraft = {
  id: string;
  status: DraftStatus;
  color: string | null;
  items: SaleItem[];
  total: number;
  createdAt: string;
  updatedAt: string;
};

export type CompletedSale = {
  id: string;
  receiptNumber: string;
  items: SaleItem[];
  total: number;
  amountPaid: number;
  changeDue: number;
  completedAt: string;
};

export type PosState = {
  fruits: Fruit[];
  displays: Display[];
  drafts: SaleDraft[];
  completedSales: CompletedSale[];
  activeDraftId: string | null;
  nextId: number;
  nextReceiptNumber: number;
};

export type DailyReport = {
  overview: {
    grossSales: number;
    completedSales: number;
  };
  byFruit: Array<{
    fruitId: string;
    fruitName: string;
    itemCount: number;
    quantityKg: number;
    grossSales: number;
  }>;
  byDisplay: Array<{
    displayId: string;
    displayName: string;
    stockNote: string;
    itemCount: number;
    quantityKg: number;
    grossSales: number;
  }>;
};

type IdKind = "display" | "draft" | "item" | "sale";

type QuickDisplayInput = {
  fruitId: string;
  name: string;
  stockNote: string;
  pricePerKg: number;
};

type DisplayPatch = Partial<Pick<Display, "fruitId" | "name" | "stockNote" | "pricePerKg" | "isActive">>;

type DraftItemInput = {
  draftId: string;
  displayId: string;
  weightKg: number;
};

function cloneState(state: PosState): PosState {
  return {
    ...state,
    fruits: state.fruits.map((fruit) => ({ ...fruit })),
    displays: state.displays.map((display) => ({ ...display })),
    drafts: state.drafts.map((draft) => ({
      ...draft,
      items: draft.items.map((item) => ({ ...item }))
    })),
    completedSales: state.completedSales.map((sale) => ({
      ...sale,
      items: sale.items.map((item) => ({ ...item }))
    }))
  };
}

function makeId(state: PosState, kind: IdKind): string {
  return `${kind}-${state.nextId}`;
}

function roundCurrency(value: number): number {
  return Math.round(value);
}

function roundWeight(value: number): number {
  return Number(value.toFixed(3));
}

function nowIso(): string {
  return new Date().toISOString();
}

function computeDraftTotal(items: SaleItem[]): number {
  return items.reduce((sum, item) => sum + item.subtotal, 0);
}

export function createInitialState(): PosState {
  return {
    fruits: [],
    displays: [],
    drafts: [],
    completedSales: [],
    activeDraftId: null,
    nextId: 1,
    nextReceiptNumber: 1
  };
}

export function upsertFruit(state: PosState, fruit: Fruit): PosState {
  const next = cloneState(state);
  const existingIndex = next.fruits.findIndex((entry) => entry.id === fruit.id);

  if (existingIndex >= 0) {
    next.fruits[existingIndex] = { ...fruit };
  } else {
    next.fruits.push({ ...fruit });
  }

  return next;
}

export function quickAddDisplay(state: PosState, input: QuickDisplayInput): PosState {
  const next = cloneState(state);
  const timestamp = nowIso();

  next.displays.push({
    id: makeId(next, "display"),
    fruitId: input.fruitId,
    name: input.name,
    stockNote: input.stockNote,
    pricePerKg: input.pricePerKg,
    isActive: true,
    updatedAt: timestamp
  });
  next.nextId += 1;

  return next;
}

export function updateDisplay(state: PosState, displayId: string, patch: DisplayPatch): PosState {
  const next = cloneState(state);
  const display = next.displays.find((entry) => entry.id === displayId);

  if (!display) {
    throw new Error(`Display ${displayId} not found`);
  }

  Object.assign(display, patch);
  display.updatedAt = nowIso();

  return next;
}

export function setDisplayPrice(state: PosState, displayId: string, pricePerKg: number): PosState {
  return updateDisplay(state, displayId, { pricePerKg });
}

export function createDraft(state: PosState): PosState {
  const next = cloneState(state);
  const timestamp = nowIso();
  const draftId = makeId(next, "draft");

  next.drafts = next.drafts.map((draft) =>
    draft.status === "active"
      ? {
          ...draft,
          status: "parked"
        }
      : draft
  );

  next.drafts.unshift({
    id: draftId,
    status: "active",
    color: null,
    items: [],
    total: 0,
    createdAt: timestamp,
    updatedAt: timestamp
  });
  next.activeDraftId = draftId;
  next.nextId += 1;

  return next;
}

export function setActiveDraft(state: PosState, draftId: string): PosState {
  const next = cloneState(state);
  let found = false;

  next.drafts = next.drafts.map((draft) => {
    if (draft.id === draftId) {
      found = true;
      return {
        ...draft,
        status: "active",
        updatedAt: nowIso()
      };
    }

    return draft.status === "active" ? { ...draft, status: "parked" } : draft;
  });

  if (!found) {
    throw new Error(`Draft ${draftId} not found`);
  }

  next.activeDraftId = draftId;

  return next;
}

export function parkDraft(state: PosState, draftId: string, color: string): PosState {
  const next = cloneState(state);
  const draft = next.drafts.find((entry) => entry.id === draftId);

  if (!draft) {
    throw new Error(`Draft ${draftId} not found`);
  }

  draft.status = "parked";
  draft.color = color;
  draft.updatedAt = nowIso();
  if (next.activeDraftId === draftId) {
    next.activeDraftId = null;
  }

  return next;
}

export function addDraftItem(state: PosState, input: DraftItemInput): PosState {
  const next = cloneState(state);
  const draft = next.drafts.find((entry) => entry.id === input.draftId);
  const display = next.displays.find((entry) => entry.id === input.displayId);

  if (!draft) {
    throw new Error(`Draft ${input.draftId} not found`);
  }
  if (!display) {
    throw new Error(`Display ${input.displayId} not found`);
  }

  const fruit = next.fruits.find((entry) => entry.id === display.fruitId);

  if (!fruit) {
    throw new Error(`Fruit ${display.fruitId} not found`);
  }

  const item: SaleItem = {
    id: makeId(next, "item"),
    displayId: display.id,
    fruitId: fruit.id,
    fruitName: fruit.name,
    displayName: display.name,
    stockNote: display.stockNote,
    weightKg: roundWeight(input.weightKg),
    pricePerKg: display.pricePerKg,
    subtotal: roundCurrency(input.weightKg * display.pricePerKg),
    createdAt: nowIso()
  };

  draft.items.push(item);
  draft.total = computeDraftTotal(draft.items);
  draft.updatedAt = nowIso();
  next.activeDraftId = draft.id;
  draft.status = "active";
  next.nextId += 1;

  return next;
}

export function removeDraftItem(state: PosState, draftId: string, itemId: string): PosState {
  const next = cloneState(state);
  const draft = next.drafts.find((entry) => entry.id === draftId);

  if (!draft) {
    throw new Error(`Draft ${draftId} not found`);
  }

  draft.items = draft.items.filter((item) => item.id !== itemId);
  draft.total = computeDraftTotal(draft.items);
  draft.updatedAt = nowIso();

  return next;
}

export function finalizeSale(
  state: PosState,
  draftId: string,
  amountPaid: number,
  completedAt = nowIso()
): PosState {
  const next = cloneState(state);
  const draft = next.drafts.find((entry) => entry.id === draftId);

  if (!draft) {
    throw new Error(`Draft ${draftId} not found`);
  }
  if (amountPaid < draft.total) {
    throw new Error("Amount paid cannot be less than total");
  }

  next.completedSales.push({
    id: makeId(next, "sale"),
    receiptNumber: `TRX-${String(next.nextReceiptNumber).padStart(4, "0")}`,
    items: draft.items.map((item) => ({ ...item })),
    total: draft.total,
    amountPaid,
    changeDue: amountPaid - draft.total,
    completedAt
  });

  next.drafts = next.drafts.filter((entry) => entry.id !== draftId);
  if (next.activeDraftId === draftId) {
    next.activeDraftId = null;
  }
  next.nextId += 1;
  next.nextReceiptNumber += 1;

  return next;
}

export function getDailyReport(state: PosState, date: string): DailyReport {
  const salesForDate = state.completedSales.filter((sale) => sale.completedAt.slice(0, 10) === date);
  const fruitSummary = new Map<
    string,
    { fruitId: string; fruitName: string; itemCount: number; quantityKg: number; grossSales: number }
  >();
  const displaySummary = new Map<
    string,
    { displayId: string; displayName: string; stockNote: string; itemCount: number; quantityKg: number; grossSales: number }
  >();

  for (const sale of salesForDate) {
    for (const item of sale.items) {
      const fruitBucket = fruitSummary.get(item.fruitId) ?? {
        fruitId: item.fruitId,
        fruitName: item.fruitName,
        itemCount: 0,
        quantityKg: 0,
        grossSales: 0
      };
      fruitBucket.itemCount += 1;
      fruitBucket.quantityKg = roundWeight(fruitBucket.quantityKg + item.weightKg);
      fruitBucket.grossSales += item.subtotal;
      fruitSummary.set(item.fruitId, fruitBucket);

      const displayBucket = displaySummary.get(item.displayId) ?? {
        displayId: item.displayId,
        displayName: item.displayName,
        stockNote: item.stockNote,
        itemCount: 0,
        quantityKg: 0,
        grossSales: 0
      };
      displayBucket.itemCount += 1;
      displayBucket.quantityKg = roundWeight(displayBucket.quantityKg + item.weightKg);
      displayBucket.grossSales += item.subtotal;
      displaySummary.set(item.displayId, displayBucket);
    }
  }

  return {
    overview: {
      grossSales: salesForDate.reduce((sum, sale) => sum + sale.total, 0),
      completedSales: salesForDate.length
    },
    byFruit: Array.from(fruitSummary.values()).sort((left, right) =>
      left.fruitName.localeCompare(right.fruitName)
    ),
    byDisplay: Array.from(displaySummary.values()).sort((left, right) =>
      left.displayName.localeCompare(right.displayName)
    )
  };
}

export function createSeedState(): PosState {
  let state = createInitialState();

  state = upsertFruit(state, {
    id: "fruit-salak",
    name: "Salak",
    code: "SLK",
    isActive: true
  });
  state = upsertFruit(state, {
    id: "fruit-jeruk",
    name: "Jeruk Medan",
    code: "JRK",
    isActive: true
  });
  state = upsertFruit(state, {
    id: "fruit-apel",
    name: "Apel Fuji",
    code: "APL",
    isActive: true
  });
  state = upsertFruit(state, {
    id: "fruit-mangga",
    name: "Mangga Harum Manis",
    code: "MNG",
    isActive: true
  });

  state = quickAddDisplay(state, {
    fruitId: "fruit-salak",
    name: "Salak Rak A",
    stockNote: "Stok lama",
    pricePerKg: 19000
  });
  state = quickAddDisplay(state, {
    fruitId: "fruit-salak",
    name: "Salak Rak B",
    stockNote: "Stok baru",
    pricePerKg: 21000
  });
  state = quickAddDisplay(state, {
    fruitId: "fruit-jeruk",
    name: "Jeruk Medan Depan",
    stockNote: "Panen pagi",
    pricePerKg: 32000
  });
  state = quickAddDisplay(state, {
    fruitId: "fruit-apel",
    name: "Apel Fuji Premium",
    stockNote: "Display tengah",
    pricePerKg: 45000
  });
  state = quickAddDisplay(state, {
    fruitId: "fruit-mangga",
    name: "Mangga Harum Manis",
    stockNote: "Sisa kemarin",
    pricePerKg: 28000
  });

  return state;
}
