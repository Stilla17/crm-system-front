const LOCALE = "uz-UZ";

const numberFormatter = new Intl.NumberFormat(LOCALE, {
  maximumFractionDigits: 2,
});

const integerFormatter = new Intl.NumberFormat(LOCALE, {
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Son (2 xonagacha kasr). null/undefined bo'lsa `emptyLabel`. */
export function formatNumber(
  value: number | null | undefined,
  emptyLabel = "—",
): string {
  return value === null || value === undefined
    ? emptyLabel
    : numberFormatter.format(value);
}

/** Butun songa yaxlitlangan summa (so'm). null/undefined bo'lsa `emptyLabel`. */
export function formatMoney(
  value: number | null | undefined,
  emptyLabel = "—",
): string {
  return value === null || value === undefined
    ? emptyLabel
    : integerFormatter.format(value);
}

/** Sana (DD.MM.YYYY). Qiymat bo'lmasa `emptyLabel`. */
export function formatDate(
  value: string | null | undefined,
  emptyLabel = "—",
): string {
  return value ? dateFormatter.format(new Date(value)) : emptyLabel;
}

const compactFormatter = new Intl.NumberFormat(LOCALE, {
  maximumFractionDigits: 1,
});

/**
 * Qisqa summa: 1,2 mlrd / 412,3 mln / 85 ming / 940.
 * Diagramma o'qlari va yorliqlari uchun (to'liq qiymat jadval va tooltipda).
 */
export function formatCompactMoney(value: number): string {
  const abs = Math.abs(value);

  if (abs >= 1e9) return `${compactFormatter.format(value / 1e9)} mlrd`;
  if (abs >= 1e6) return `${compactFormatter.format(value / 1e6)} mln`;
  if (abs >= 1e3) return `${compactFormatter.format(value / 1e3)} ming`;

  return integerFormatter.format(value);
}
