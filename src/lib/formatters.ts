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
