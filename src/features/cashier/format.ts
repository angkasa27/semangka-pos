const currencyFormatter = new Intl.NumberFormat("id-ID");

export function formatRupiah(value: number) {
  return `Rp ${currencyFormatter.format(Math.round(value))}`;
}

export function formatWeight(value: number) {
  return `${value.toFixed(value % 1 === 0 ? 0 : 2)} kg`;
}

export function formatInputWeight(input: string) {
  if (!input) {
    return "0 kg";
  }

  return `${input} kg`;
}
