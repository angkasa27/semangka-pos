"use client";

import {
  createContext,
  type PropsWithChildren,
  useContext,
  useState,
} from "react";
import { createStore, type StoreApi } from "zustand/vanilla";
import { useStore } from "zustand";
import { catalogSeed, quickCashOptions } from "@/features/cashier/data";
import type {
  CashierActions,
  CashierState,
  CashierStore,
  CatalogFilterLevel,
  CatalogItem,
  DraftLineItem,
  SaleDraft,
} from "@/features/cashier/types";

type CashierStoreApi = StoreApi<CashierStore>;

const CashierStoreContext = createContext<CashierStoreApi | null>(null);

function parseNumericInput(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function createDraft(index: number): SaleDraft {
  return {
    id: `draft-${index}`,
    label: `Draf ${index}`,
    items: [],
    itemTypeCount: 0,
  };
}

function getNextDraftNumber(drafts: SaleDraft[]) {
  return (
    drafts.reduce((max, draft) => {
      const numeric = Number(draft.id.replace("draft-", ""));
      return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
    }, 0) + 1
  );
}

function rebuildDraft(draft: SaleDraft): SaleDraft {
  return {
    ...draft,
    itemTypeCount: new Set(draft.items.map((item) => item.displayId)).size,
  };
}

function isDraftEmpty(draft: SaleDraft) {
  return draft.items.length === 0;
}

function findEmptyDraftIndex(drafts: SaleDraft[]) {
  return drafts.findIndex(isDraftEmpty);
}

function findNearestFilledDraftIndex(drafts: SaleDraft[], fromIndex: number) {
  let bestIndex = -1;
  let bestDistance = Number.POSITIVE_INFINITY;

  drafts.forEach((draft, index) => {
    if (isDraftEmpty(draft)) {
      return;
    }

    const distance = Math.abs(index - fromIndex);
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  });

  return bestIndex;
}

function ensureSingleEmptyDraft(
  drafts: SaleDraft[],
  nextDraftNumber: number,
  preferredEmptyIndex?: number,
) {
  const emptyIndexes = drafts
    .map((draft, index) => (isDraftEmpty(draft) ? index : -1))
    .filter((index) => index !== -1);

  if (emptyIndexes.length === 0) {
    if (
      preferredEmptyIndex != null &&
      preferredEmptyIndex >= 0 &&
      preferredEmptyIndex <= drafts.length
    ) {
      const nextDrafts = [...drafts];
      nextDrafts.splice(preferredEmptyIndex, 0, createDraft(nextDraftNumber));
      return nextDrafts;
    }

    return [...drafts, createDraft(nextDraftNumber)];
  }

  const keepIndex =
    preferredEmptyIndex != null && emptyIndexes.includes(preferredEmptyIndex)
      ? preferredEmptyIndex
      : emptyIndexes[0];

  return drafts.filter((draft, index) => !isDraftEmpty(draft) || index === keepIndex);
}

function buildFilterLevels(
  catalogItems: CatalogItem[],
  filterPath: Array<string | null>,
): CatalogFilterLevel[] {
  const rootOptions = Array.from(
    new Set(catalogItems.map((item) => item.categoryPath[0])),
  ).map((label) => ({
    id: label,
    label,
  }));

  const levels: CatalogFilterLevel[] = [
    {
      id: "root",
      title: "Kategori",
      options: rootOptions,
      selectedId: filterPath[0] ?? null,
    },
  ];

  let currentItems = catalogItems;

  for (let depth = 0; depth < filterPath.length; depth += 1) {
    const selected = filterPath[depth];
    if (selected) {
      currentItems = currentItems.filter(
        (item) => item.categoryPath[depth] === selected,
      );
    }

    const nextDepth = depth + 1;
    const options = Array.from(
      new Set(
        currentItems
          .map((item) => item.categoryPath[nextDepth])
          .filter((option): option is string => Boolean(option)),
      ),
    ).map((label) => ({
      id: label,
      label,
    }));

    if (selected && options.length > 0) {
      levels.push({
        id: `level-${nextDepth}`,
        title: nextDepth === 1 ? selected : "Varian",
        allLabel:
          nextDepth === 1 ? `Semua ${selected.toLowerCase()}` : "Semua varian",
        options,
        selectedId: filterPath[nextDepth] ?? null,
      });
    }
  }

  return levels;
}

function filterCatalogItems(
  catalogItems: CatalogItem[],
  filterPath: Array<string | null>,
) {
  return catalogItems.filter((item) =>
    filterPath.every((selected, index) =>
      selected ? item.categoryPath[index] === selected : true,
    ),
  );
}

function buildComputedState(base: {
  catalogItems: CatalogItem[];
  filterPath: Array<string | null>;
  drafts: SaleDraft[];
  activeDraftId: string;
  selectedItemId: string | null;
  weightInput: string;
  priceEditor: CashierState["priceEditor"];
  checkout: CashierState["checkout"];
}): CashierState {
  const drafts = base.drafts.map(rebuildDraft);
  const filterLevels = buildFilterLevels(base.catalogItems, base.filterPath);
  const visibleCatalogItems = filterCatalogItems(base.catalogItems, base.filterPath);
  const selectedItem =
    base.catalogItems.find((item) => item.id === base.selectedItemId) ?? null;
  const weightValue = parseNumericInput(base.weightInput);

  return {
    catalogItems: base.catalogItems,
    filterPath: base.filterPath,
    filterLevels,
    visibleCatalogItems,
    drafts,
    activeDraftId: base.activeDraftId,
    selectedItemId: base.selectedItemId,
    selectedItem,
    weightInput: base.weightInput,
    liveSubtotal: selectedItem ? selectedItem.pricePerKg * weightValue : 0,
    priceEditor: base.priceEditor,
    checkout: base.checkout,
  };
}

export function defaultCashierState(): CashierState {
  return buildComputedState({
    catalogItems: catalogSeed,
    filterPath: [null, null, null],
    drafts: [createDraft(1)],
    activeDraftId: "draft-1",
    selectedItemId: null,
    weightInput: "",
    priceEditor: {
      open: false,
      inputValue: "",
    },
    checkout: {
      open: false,
      cashReceivedInput: "",
      quickAmounts: quickCashOptions,
    },
  });
}

function withActions(
  set: (
    updater:
      | Partial<CashierStore>
      | ((state: CashierStore) => Partial<CashierStore> | CashierStore),
  ) => void,
): CashierActions {
  return {
    selectDraft: (draftId) => {
      set((state) => buildComputedState({ ...state, activeDraftId: draftId }));
    },
    parkActiveDraft: () => {
      set((state) => {
        const activeDraftIndex = state.drafts.findIndex(
          (draft) => draft.id === state.activeDraftId,
        );
        const activeDraft = activeDraftIndex >= 0 ? state.drafts[activeDraftIndex] : null;

        if (!activeDraft || isDraftEmpty(activeDraft)) {
          return state;
        }

        const emptyIndex = findEmptyDraftIndex(state.drafts);
        const nextIndex = getNextDraftNumber(state.drafts);
        const drafts =
          emptyIndex === -1
            ? [...state.drafts, createDraft(nextIndex)]
            : state.drafts;
        const nextActiveDraft =
          drafts[findEmptyDraftIndex(drafts)] ?? drafts[drafts.length - 1];

        return buildComputedState({
          ...state,
          drafts,
          activeDraftId: nextActiveDraft.id,
          selectedItemId: null,
          weightInput: "",
        });
      });
    },
    createDraft: () => {
      set((state) => {
        const nextDraft = createDraft(getNextDraftNumber(state.drafts));

        return buildComputedState({
          ...state,
          drafts: [...state.drafts, nextDraft],
          activeDraftId: nextDraft.id,
          selectedItemId: null,
          weightInput: "",
        });
      });
    },
    selectFilterOption: (levelIndex, optionId) => {
      set((state) => {
        const nextPath = [...state.filterPath];
        nextPath[levelIndex] = optionId;

        for (let index = levelIndex + 1; index < nextPath.length; index += 1) {
          nextPath[index] = null;
        }

        return buildComputedState({
          ...state,
          filterPath: nextPath,
          selectedItemId: optionId ? state.selectedItemId : null,
          weightInput: optionId ? state.weightInput : "",
        });
      });
    },
    selectCatalogItem: (itemId) => {
      set((state) =>
        buildComputedState({
          ...state,
          selectedItemId: itemId,
          weightInput: "",
        }),
      );
    },
    clearSelectedItem: () => {
      set((state) =>
        buildComputedState({
          ...state,
          selectedItemId: null,
          weightInput: "",
        }),
      );
    },
    appendWeightKey: (key) => {
      set((state) => {
        if (!state.selectedItemId) {
          return state;
        }

        if (key === "C") {
          return buildComputedState({
            ...state,
            weightInput: "",
          });
        }

        if (key === "." && state.weightInput.includes(".")) {
          return state;
        }

        return buildComputedState({
          ...state,
          weightInput: `${state.weightInput}${key}`,
        });
      });
    },
    clearWeightInput: () => {
      set((state) =>
        buildComputedState({
          ...state,
          weightInput: "",
        }),
      );
    },
    addSelectedItemToDraft: () => {
      set((state) => {
        const selectedItem =
          state.catalogItems.find((item) => item.id === state.selectedItemId) ?? null;
        const weightKg = parseNumericInput(state.weightInput);

        if (!selectedItem || weightKg <= 0) {
          return state;
        }

        const nextItem: DraftLineItem = {
          id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          displayId: selectedItem.id,
          displayNameSnapshot: selectedItem.name,
          weightKg,
          pricePerKgSnapshot: selectedItem.pricePerKg,
          subtotal: weightKg * selectedItem.pricePerKg,
        };

        const drafts = state.drafts.map((draft) =>
          draft.id === state.activeDraftId
            ? { ...draft, items: [...draft.items, nextItem] }
            : draft,
        );

        return buildComputedState({
          ...state,
          drafts,
          selectedItemId: null,
          weightInput: "",
        });
      });
    },
    removeDraftLineItem: (itemId) => {
      set((state) => {
        const updatedDrafts = state.drafts.map((draft) =>
          draft.id === state.activeDraftId
            ? {
                ...draft,
                items: draft.items.filter((item) => item.id !== itemId),
              }
            : draft,
        );
        const activeDraftIndex = updatedDrafts.findIndex(
          (draft) => draft.id === state.activeDraftId,
        );
        const nextDrafts = ensureSingleEmptyDraft(
          updatedDrafts,
          getNextDraftNumber(updatedDrafts),
          activeDraftIndex >= 0 && isDraftEmpty(updatedDrafts[activeDraftIndex])
            ? activeDraftIndex
            : undefined,
        );

        let nextActiveDraftId = state.activeDraftId;
        if (!nextDrafts.find((draft) => draft.id === nextActiveDraftId)) {
          const nearestFilledIndex = findNearestFilledDraftIndex(nextDrafts, activeDraftIndex);
          nextActiveDraftId =
            (nearestFilledIndex >= 0 ? nextDrafts[nearestFilledIndex] : nextDrafts[findEmptyDraftIndex(nextDrafts)])?.id ??
            nextDrafts[0].id;
        }

        return buildComputedState({
          ...state,
          drafts: nextDrafts,
          activeDraftId: nextActiveDraftId,
        });
      });
    },
    openPriceEdit: () => {
      set((state) => {
        const selectedItem =
          state.catalogItems.find((item) => item.id === state.selectedItemId) ?? null;

        if (!selectedItem) {
          return state;
        }

        return buildComputedState({
          ...state,
          priceEditor: {
            open: true,
            inputValue: "",
          },
        });
      });
    },
    closePriceEdit: () => {
      set((state) =>
        buildComputedState({
          ...state,
          priceEditor: {
            open: false,
            inputValue: "",
          },
        }),
      );
    },
    appendPriceKey: (key) => {
      set((state) => {
        if (!state.priceEditor.open) {
          return state;
        }

        if (key === "C") {
          return buildComputedState({
            ...state,
            priceEditor: {
              ...state.priceEditor,
              inputValue: "",
            },
          });
        }

        return buildComputedState({
          ...state,
          priceEditor: {
            ...state.priceEditor,
            inputValue: `${state.priceEditor.inputValue}${key}`,
          },
        });
      });
    },
    submitPriceChange: () => {
      set((state) => {
        if (!state.selectedItemId) {
          return state;
        }

        const nextPrice = parseNumericInput(state.priceEditor.inputValue);
        if (nextPrice <= 0) {
          return buildComputedState({
            ...state,
            priceEditor: {
              open: false,
              inputValue: "",
            },
          });
        }

        const catalogItems = state.catalogItems.map((item) =>
          item.id === state.selectedItemId ? { ...item, pricePerKg: nextPrice } : item,
        );

        return buildComputedState({
          ...state,
          catalogItems,
          priceEditor: {
            open: false,
            inputValue: "",
          },
        });
      });
    },
    openCheckout: () => {
      set((state) => {
        const activeDraft = state.drafts.find(
          (draft) => draft.id === state.activeDraftId,
        );
        if (!activeDraft || activeDraft.items.length === 0) {
          return state;
        }

        return buildComputedState({
          ...state,
          checkout: {
            ...state.checkout,
            open: true,
            cashReceivedInput: "",
          },
        });
      });
    },
    closeCheckout: () => {
      set((state) =>
        buildComputedState({
          ...state,
          checkout: {
            ...state.checkout,
            open: false,
            cashReceivedInput: "",
          },
        }),
      );
    },
    applyQuickCashAmount: (amount) => {
      set((state) => {
        const activeDraft = state.drafts.find(
          (draft) => draft.id === state.activeDraftId,
        );
        const total =
          activeDraft?.items.reduce((sum, item) => sum + item.subtotal, 0) ?? 0;

        return buildComputedState({
          ...state,
          checkout: {
            ...state.checkout,
            cashReceivedInput: String(amount === "pas" ? total : amount),
          },
        });
      });
    },
    appendCheckoutCashKey: (key) => {
      set((state) => {
        if (!state.checkout.open) {
          return state;
        }

        if (key === "C") {
          return buildComputedState({
            ...state,
            checkout: {
              ...state.checkout,
              cashReceivedInput: "",
            },
          });
        }

        return buildComputedState({
          ...state,
          checkout: {
            ...state.checkout,
            cashReceivedInput: `${state.checkout.cashReceivedInput}${key}`,
          },
        });
      });
    },
    completeCheckout: () => {
      set((state) => {
        const activeDraftIndex = state.drafts.findIndex(
          (draft) => draft.id === state.activeDraftId,
        );
        if (activeDraftIndex === -1) {
          return state;
        }

        const activeDraft = state.drafts[activeDraftIndex];
        const otherDrafts = state.drafts.filter(
          (draft) => draft.id !== state.activeDraftId,
        );
        const existingEmptyIndex = findEmptyDraftIndex(otherDrafts);
        const drafts =
          existingEmptyIndex === -1
            ? (() => {
                const recycledDraft: SaleDraft = {
                  ...activeDraft,
                  items: [],
                  itemTypeCount: 0,
                };
                const nextDrafts = [...otherDrafts];
                nextDrafts.splice(
                  Math.min(activeDraftIndex, nextDrafts.length),
                  0,
                  recycledDraft,
                );
                return nextDrafts;
              })()
            : ensureSingleEmptyDraft(
                otherDrafts,
                getNextDraftNumber(state.drafts),
                existingEmptyIndex,
              );

        const nearestFilledIndex = findNearestFilledDraftIndex(drafts, activeDraftIndex);
        const fallbackEmptyIndex = findEmptyDraftIndex(drafts);
        const nextActiveDraftId =
          (nearestFilledIndex >= 0 ? drafts[nearestFilledIndex] : drafts[fallbackEmptyIndex])?.id ??
          drafts[0].id;

        return buildComputedState({
          ...state,
          drafts,
          activeDraftId: nextActiveDraftId,
          selectedItemId: null,
          weightInput: "",
          checkout: {
            ...state.checkout,
            open: false,
            cashReceivedInput: "",
          },
        });
      });
    },
  };
}

export function createCashierStore(initialState = defaultCashierState()) {
  return createStore<CashierStore>()((set) => ({
    ...initialState,
    ...withActions(set),
  }));
}

export function CashierStoreProvider({
  children,
}: PropsWithChildren) {
  const [store] = useState(() => createCashierStore());

  return (
    <CashierStoreContext.Provider value={store}>
      {children}
    </CashierStoreContext.Provider>
  );
}

export function useCashierStore<T>(selector: (state: CashierStore) => T) {
  const store = useContext(CashierStoreContext);
  if (!store) {
    throw new Error("useCashierStore must be used inside CashierStoreProvider");
  }

  return useStore(store, selector);
}

export function useCashierApi() {
  return useCashierStore((state) => state);
}

export function getActiveDraft(state: CashierState) {
  return state.drafts.find((draft) => draft.id === state.activeDraftId) ?? null;
}

export function getDraftTotal(draft: SaleDraft | null) {
  return draft?.items.reduce((sum, item) => sum + item.subtotal, 0) ?? 0;
}

export function getCheckoutChange(state: CashierState) {
  const draftTotal = getDraftTotal(getActiveDraft(state));
  return Math.max(parseNumericInput(state.checkout.cashReceivedInput) - draftTotal, 0);
}

export function getCatalogItemAriaLabel(item: CatalogItem) {
  return `${item.name} Rp ${item.pricePerKg} per kg`;
}
