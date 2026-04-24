import {
  createDraft,
  createInitialState,
  finalizeSale,
  getDailyReport,
  parkDraft,
  quickAddDisplay,
  removeDraftItem,
  setActiveDraft,
  setDisplayPrice,
  upsertFruit,
  addDraftItem
} from "../src/lib/pos-store";

describe("fruit POS store", () => {
  test("locks price snapshot on each item while allowing later display price updates", () => {
    let state = createInitialState();

    state = upsertFruit(state, {
      id: "fruit-salak",
      name: "Salak",
      code: "SLK",
      isActive: true
    });

    state = quickAddDisplay(state, {
      fruitId: "fruit-salak",
      name: "Salak Rak A",
      stockNote: "Stok lama",
      pricePerKg: 19000
    });

    const displayId = state.displays[0].id;

    state = createDraft(state);
    const firstDraftId = state.activeDraftId;

    state = addDraftItem(state, {
      draftId: firstDraftId!,
      displayId,
      weightKg: 0.5
    });

    state = setDisplayPrice(state, displayId, 21000);
    state = addDraftItem(state, {
      draftId: firstDraftId!,
      displayId,
      weightKg: 1
    });

    const draft = state.drafts.find((entry) => entry.id === firstDraftId)!;

    expect(draft.items[0]).toMatchObject({
      pricePerKg: 19000,
      subtotal: 9500
    });
    expect(draft.items[1]).toMatchObject({
      pricePerKg: 21000,
      subtotal: 21000
    });
  });

  test("parks drafts with colors and keeps them reopenable even when colors repeat", () => {
    let state = createInitialState();

    state = upsertFruit(state, {
      id: "fruit-jeruk",
      name: "Jeruk Medan",
      code: "JRK",
      isActive: true
    });

    state = quickAddDisplay(state, {
      fruitId: "fruit-jeruk",
      name: "Jeruk Display",
      stockNote: "Pagi",
      pricePerKg: 32000
    });

    const displayId = state.displays[0].id;

    state = createDraft(state);
    const draftA = state.activeDraftId!;
    state = addDraftItem(state, { draftId: draftA, displayId, weightKg: 1 });
    state = parkDraft(state, draftA, "amber");

    state = createDraft(state);
    const draftB = state.activeDraftId!;
    state = addDraftItem(state, { draftId: draftB, displayId, weightKg: 0.75 });
    state = parkDraft(state, draftB, "amber");

    const parked = state.drafts.filter((entry) => entry.status === "parked");
    const parkedById = new Map(parked.map((entry) => [entry.id, entry]));

    expect(parked).toHaveLength(2);
    expect(parked.map((entry) => entry.color)).toEqual(["amber", "amber"]);
    expect(parkedById.get(draftA)?.total).toBe(32000);
    expect(parkedById.get(draftB)?.total).toBe(24000);

    state = setActiveDraft(state, draftB);

    expect(state.activeDraftId).toBe(draftB);
    expect(state.drafts.find((entry) => entry.id === draftB)?.status).toBe("active");
    expect(state.drafts.find((entry) => entry.id === draftA)?.status).toBe("parked");
  });

  test("removes mistaken items so operators can re-enter them", () => {
    let state = createInitialState();

    state = upsertFruit(state, {
      id: "fruit-apel",
      name: "Apel Fuji",
      code: "APL",
      isActive: true
    });

    state = quickAddDisplay(state, {
      fruitId: "fruit-apel",
      name: "Apel Fuji Rak",
      stockNote: "Display tengah",
      pricePerKg: 45000
    });

    const displayId = state.displays[0].id;

    state = createDraft(state);
    const draftId = state.activeDraftId!;
    state = addDraftItem(state, { draftId, displayId, weightKg: 0.6 });
    const itemId = state.drafts[0].items[0].id;

    state = removeDraftItem(state, draftId, itemId);

    expect(state.drafts[0].items).toHaveLength(0);
    expect(state.drafts[0].total).toBe(0);
  });

  test("finalizes cash sales and builds daily report from completed transactions only", () => {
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

    const [salakA, salakB, jeruk] = state.displays.map((display) => display.id);

    state = createDraft(state);
    const draftOne = state.activeDraftId!;
    state = addDraftItem(state, { draftId: draftOne, displayId: salakA, weightKg: 0.5 });
    state = addDraftItem(state, { draftId: draftOne, displayId: jeruk, weightKg: 1 });
    state = finalizeSale(state, draftOne, 50000, "2026-04-23T08:15:00.000Z");

    state = createDraft(state);
    const draftTwo = state.activeDraftId!;
    state = addDraftItem(state, { draftId: draftTwo, displayId: salakB, weightKg: 1 });
    state = finalizeSale(state, draftTwo, 25000, "2026-04-23T10:00:00.000Z");

    state = createDraft(state);
    const pendingDraft = state.activeDraftId!;
    state = addDraftItem(state, { draftId: pendingDraft, displayId: salakA, weightKg: 0.25 });
    state = parkDraft(state, pendingDraft, "green");

    const completedOne = state.completedSales[0];
    const report = getDailyReport(state, "2026-04-23");

    expect(completedOne.total).toBe(41500);
    expect(completedOne.amountPaid).toBe(50000);
    expect(completedOne.changeDue).toBe(8500);
    expect(state.drafts.every((entry) => entry.id !== draftOne && entry.id !== draftTwo)).toBe(true);

    expect(report.overview.grossSales).toBe(62500);
    expect(report.overview.completedSales).toBe(2);
    expect(report.byFruit).toEqual([
      { fruitId: "fruit-jeruk", fruitName: "Jeruk Medan", itemCount: 1, quantityKg: 1, grossSales: 32000 },
      { fruitId: "fruit-salak", fruitName: "Salak", itemCount: 2, quantityKg: 1.5, grossSales: 30500 }
    ]);
    expect(report.byDisplay).toEqual([
      { displayId: jeruk, displayName: "Jeruk Medan Depan", stockNote: "Panen pagi", itemCount: 1, quantityKg: 1, grossSales: 32000 },
      { displayId: salakA, displayName: "Salak Rak A", stockNote: "Stok lama", itemCount: 1, quantityKg: 0.5, grossSales: 9500 },
      { displayId: salakB, displayName: "Salak Rak B", stockNote: "Stok baru", itemCount: 1, quantityKg: 1, grossSales: 21000 }
    ]);
  });
});
