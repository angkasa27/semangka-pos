import { describe, expect, test } from "vitest";
import {
  createCashierStore,
  defaultCashierState,
} from "@/features/cashier/store/use-cashier-store";

describe("cashier store", () => {
  test("starts with exactly one empty slot", () => {
    const store = createCashierStore(defaultCashierState());

    const state = store.getState();

    expect(state.drafts).toHaveLength(1);
    expect(state.drafts[0]?.items).toHaveLength(0);
    expect(state.activeDraftId).toBe(state.drafts[0]?.id);
  });

  test("parking a filled draft keeps it filled and opens exactly one empty slot", () => {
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

    expect(state.drafts).toHaveLength(2);
    expect(parkedDraft?.items).toHaveLength(1);
    expect(activeDraft?.items).toHaveLength(0);
    expect(state.activeDraftId).not.toBe(activeBeforePark);
  });

  test("parking an empty slot does nothing", () => {
    const store = createCashierStore(defaultCashierState());

    store.getState().parkActiveDraft();

    const state = store.getState();
    expect(state.drafts).toHaveLength(1);
    expect(state.drafts[0]?.items).toHaveLength(0);
    expect(state.activeDraftId).toBe(state.drafts[0]?.id);
  });

  test("recycles checked out slot in place when no other empty slot exists", () => {
    const store = createCashierStore(defaultCashierState());
    const item = store.getState().visibleCatalogItems[0];

    store.getState().selectCatalogItem(item.id);
    store.getState().appendWeightKey("1");
    store.getState().addSelectedItemToDraft();

    const checkedOutDraftId = store.getState().activeDraftId;

    store.getState().openCheckout();
    store.getState().applyQuickCashAmount("pas");
    store.getState().completeCheckout();

    const state = store.getState();
    expect(state.drafts).toHaveLength(1);
    expect(state.drafts[0]?.id).toBe(checkedOutDraftId);
    expect(state.drafts[0]?.items).toHaveLength(0);
    expect(state.activeDraftId).toBe(checkedOutDraftId);
  });

  test("example flow keeps only one empty slot and recycles slot one after checkout", () => {
    const store = createCashierStore(defaultCashierState());
    const item = store.getState().visibleCatalogItems[0];

    store.getState().selectCatalogItem(item.id);
    store.getState().appendWeightKey("1");
    store.getState().addSelectedItemToDraft();
    const slot1Id = store.getState().activeDraftId;

    store.getState().parkActiveDraft();
    const slot2Id = store.getState().activeDraftId;

    store.getState().selectCatalogItem(item.id);
    store.getState().appendWeightKey("2");
    store.getState().addSelectedItemToDraft();

    store.getState().selectDraft(slot1Id);
    store.getState().openCheckout();
    store.getState().applyQuickCashAmount("pas");
    store.getState().completeCheckout();

    let state = store.getState();
    expect(state.drafts).toHaveLength(2);
    expect(state.drafts[0]?.id).toBe(slot1Id);
    expect(state.drafts[0]?.items).toHaveLength(0);
    expect(state.drafts[1]?.id).toBe(slot2Id);
    expect(state.drafts[1]?.items).toHaveLength(1);
    expect(state.activeDraftId).toBe(slot2Id);

    store.getState().openCheckout();
    store.getState().applyQuickCashAmount("pas");
    store.getState().completeCheckout();

    state = store.getState();
    expect(state.drafts).toHaveLength(1);
    expect(state.drafts[0]?.items).toHaveLength(0);
    expect(state.activeDraftId).toBe(state.drafts[0]?.id);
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

  test("removing the last item keeps exactly one empty slot", () => {
    const store = createCashierStore(defaultCashierState());
    const item = store.getState().visibleCatalogItems[0];

    store.getState().selectCatalogItem(item.id);
    store.getState().appendWeightKey("2");
    store.getState().addSelectedItemToDraft();
    const lineId = store.getState().drafts[0]?.items[0]?.id;
    if (!lineId) {
      throw new Error("missing line item");
    }

    store.getState().removeDraftLineItem(lineId);

    const state = store.getState();

    expect(state.drafts).toHaveLength(1);
    expect(state.drafts[0]?.items).toHaveLength(0);
  });
});
