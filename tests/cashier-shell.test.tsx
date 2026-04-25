import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { CashierApp } from "@/features/cashier/cashier-app";

describe("cashier shell", () => {
  function getSlotButtons() {
    return screen.getAllByRole("button", { name: /^Slot \d+, \d+ jenis$/ });
  }

  test("renders the three core panels", () => {
    render(<CashierApp />);

    expect(screen.getByText("Transaksi Berjalan")).toBeTruthy();
    expect(screen.getByText("Pilih Barang")).toBeTruthy();
    expect(screen.getByText("Input Barang")).toBeTruthy();
  });

  test("reveals deeper filters with default Semua when a parent category is selected", () => {
    render(<CashierApp />);

    fireEvent.click(screen.getByRole("button", { name: "Buah" }));

    expect(screen.getByRole("button", { name: "Semua buah" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Semangka" })).toBeTruthy();
  });

  test("keeps the input panel disabled until an item is selected, then resets after adding", () => {
    render(<CashierApp />);

    const addButton = screen.getByRole("button", { name: "Tambah" }) as HTMLButtonElement;
    const editPriceButton = screen.getByRole("button", { name: "Edit harga" }) as HTMLButtonElement;
    const saveButton = screen.getByRole("button", { name: "Simpan" }) as HTMLButtonElement;
    expect(addButton.disabled).toBe(true);
    expect(editPriceButton.disabled).toBe(true);
    expect(saveButton.disabled).toBe(true);
    expect(screen.getByText("Berat")).toBeTruthy();
    expect(screen.getByText("0 kg")).toBeTruthy();

    const emptyPreview = screen.getByTestId("item-preview");
    expect(emptyPreview.className).toContain("min-h-[184px]");

    fireEvent.click(screen.getByRole("button", { name: "Buah" }));
    fireEvent.click(screen.getByRole("button", { name: "Semangka" }));
    fireEvent.click(screen.getByRole("button", { name: "Semangka Tanpa Biji Rp 20000 per kg" }));

    expect(addButton.disabled).toBe(true);
    expect(editPriceButton.disabled).toBe(false);
    expect(saveButton.disabled).toBe(true);

    const selectedPreview = screen.getByTestId("item-preview");
    expect(selectedPreview.className).toContain("min-h-[184px]");

    fireEvent.click(screen.getByRole("button", { name: "7" }));
    fireEvent.click(screen.getByRole("button", { name: "." }));
    fireEvent.click(screen.getByRole("button", { name: "5" }));

    expect(addButton.disabled).toBe(false);

    fireEvent.click(addButton);

    expect(addButton.disabled).toBe(true);
    expect(editPriceButton.disabled).toBe(true);
    expect(saveButton.disabled).toBe(false);
    expect(screen.getByText("Belum ada item dipilih")).toBeTruthy();
    expect(screen.getByText("0 kg")).toBeTruthy();
  });

  test("parking and checkout keep slot numbering tight with one empty slot maximum", () => {
    render(<CashierApp />);

    expect(getSlotButtons()).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Buah" }));
    fireEvent.click(screen.getByRole("button", { name: "Semangka" }));
    fireEvent.click(screen.getByRole("button", { name: "Semangka Tanpa Biji Rp 20000 per kg" }));
    fireEvent.click(screen.getByRole("button", { name: "1" }));
    fireEvent.click(screen.getByRole("button", { name: "Tambah" }));
    fireEvent.click(screen.getByRole("button", { name: "Simpan" }));

    expect(getSlotButtons()).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Semangka Tanpa Biji Rp 20000 per kg" }));
    fireEvent.click(screen.getByRole("button", { name: "2" }));
    fireEvent.click(screen.getByRole("button", { name: "Tambah" }));

    fireEvent.click(screen.getByRole("button", { name: "Slot 1, 1 jenis" }));
    fireEvent.click(screen.getByRole("button", { name: "Checkout" }));
    fireEvent.click(screen.getByRole("button", { name: "Pas" }));
    fireEvent.click(screen.getByRole("button", { name: "Selesaikan" }));

    expect(getSlotButtons()).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Slot 2, 1 jenis" }));
    fireEvent.click(screen.getByRole("button", { name: "Checkout" }));
    fireEvent.click(screen.getByRole("button", { name: "Pas" }));
    fireEvent.click(screen.getByRole("button", { name: "Selesaikan" }));

    expect(getSlotButtons()).toHaveLength(1);
  });

  test("opens checkout with quick cash chips and keypad", () => {
    render(<CashierApp />);

    fireEvent.click(screen.getByRole("button", { name: "Buah" }));
    fireEvent.click(screen.getByRole("button", { name: "Semangka" }));
    fireEvent.click(screen.getByRole("button", { name: "Semangka Tanpa Biji Rp 20000 per kg" }));
    fireEvent.click(screen.getByRole("button", { name: "1" }));
    fireEvent.click(screen.getByRole("button", { name: "Tambah" }));
    fireEvent.click(screen.getByRole("button", { name: "Checkout" }));

    expect(screen.getByText("Checkout Tunai")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Pas" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "50rb" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "200rb" })).toBeTruthy();
  });

  test("opens price edit sheet from the input panel", () => {
    render(<CashierApp />);

    fireEvent.click(screen.getByRole("button", { name: "Buah" }));
    fireEvent.click(screen.getByRole("button", { name: "Semangka" }));
    fireEvent.click(screen.getByRole("button", { name: "Semangka Tanpa Biji Rp 20000 per kg" }));
    fireEvent.click(screen.getByRole("button", { name: "Edit harga" }));

    expect(screen.getByText("Ubah Harga Aktif")).toBeTruthy();
    expect(screen.getByText("Atur harga aktif item")).toBeTruthy();
    expect(screen.getByText("Harga baru")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Simpan Harga" })).toBeTruthy();
  });
});
