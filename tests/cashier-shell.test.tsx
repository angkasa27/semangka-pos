import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { CashierApp } from "@/features/cashier/cashier-app";

describe("cashier shell", () => {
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
    expect(addButton.disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Buah" }));
    fireEvent.click(screen.getByRole("button", { name: "Semangka" }));
    fireEvent.click(screen.getByRole("button", { name: "Semangka Tanpa Biji Rp 20000 per kg" }));

    expect(addButton.disabled).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "7" }));
    fireEvent.click(screen.getByRole("button", { name: "." }));
    fireEvent.click(screen.getByRole("button", { name: "5" }));
    fireEvent.click(addButton);

    expect(addButton.disabled).toBe(true);
    expect(screen.getByText("Belum ada item dipilih")).toBeTruthy();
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
});
