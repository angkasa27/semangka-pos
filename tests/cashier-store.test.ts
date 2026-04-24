import { describe, expect, test } from "vitest";
import {
  createCashierStore,
  defaultCashierState,
} from "@/features/cashier/store/use-cashier-store";

describe("cashier store", () => {
  test("parks the active draft and opens a fresh empty draft", () => {
    const store = createCashierStore(defaultCashierState());

    const firstItem = store.getState().visibleCatalogItems[0];
    store.getState().selectCatalogItem(firstItem.id);
    store.getState().appendWeightKey("1");
    store.getState().appendWeightKey(".");
    store.getState().appendWeightKey("2");
    store.getState().addSelectedItemToDraft();

    const activeBeforePark = store.getState().activeDraftId;

    store.getState().parkActiveDraft();

    const state = store.getState();
    const parkedDraft = state.drafts.find((draft) => draft.id === activeBeforePark);
    const activeDraft = state.drafts.find((draft) => draft.id === state.activeDraftId);

    expect(parkedDraft?.status).toBe("parked");
    expect(activeDraft?.status).toBe("active");
    expect(activeDraft?.items).toHaveLength(0);
    expect(state.activeDraftId).not.toBe(activeBeforePark);
  });

  test("price edits only affect future items", () => {
    const store = createCashierStore(defaultCashierState());
    const item = store.getState().visibleCatalogItems[0];

    store.getState().selectCatalogItem(item.id);
    store.getState().appendWeightKey("1");
    store.getState().addSelectedItemToDraft();

    store.getState().selectCatalogItem(item.id);
    store.getState().openPriceEdit();
    store.getState().appendPriceKey("5");
    store.getState().appendPriceKey("0");
    store.getState().appendPriceKey("0");
    store.getState().appendPriceKey("0");
    store.getState().appendPriceKey("0");
    store.getState().submitPriceChange();
    store.getState().appendWeightKey("1");
    store.getState().addSelectedItemToDraft();

    const draft = store.getState().drafts.find(
      (candidate) => candidate.id === store.getState().activeDraftId,
    );

    expect(draft?.items[0].pricePerKgSnapshot).toBe(item.pricePerKg);
    expect(draft?.items[1].pricePerKgSnapshot).toBe(50000);
  });

  test("checkout clears the completed draft and keeps a fresh active draft", () => {
    const store = createCashierStore(defaultCashierState());
    const item = store.getState().visibleCatalogItems[0];

    store.getState().selectCatalogItem(item.id);
    store.getState().appendWeightKey("2");
    store.getState().addSelectedItemToDraft();

    const completedDraftId = store.getState().activeDraftId;

    store.getState().openCheckout();
    store.getState().applyQuickCashAmount("pas");
    store.getState().completeCheckout();

    const state = store.getState();
    const completedDraft = state.drafts.find((draft) => draft.id === completedDraftId);
    const activeDraft = state.drafts.find((draft) => draft.id === state.activeDraftId);

    expect(completedDraft).toBeUndefined();
    expect(activeDraft?.items).toHaveLength(0);
    expect(state.checkout.open).toBe(false);
  });
});
