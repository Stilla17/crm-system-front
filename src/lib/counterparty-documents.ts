import type { CounterpartyDocumentType } from "src/types/counterparty-document.type";

export const documentTypeLabels: Record<CounterpartyDocumentType, string> = {
  demand: "Otgruzka",
  salesreturn: "Qaytarish",
  paymentin: "Bank orqali to‘lov",
  cashin: "Kassa orqali to‘lov",
};

export const isPaymentDocument = (type: CounterpartyDocumentType) =>
  type === "paymentin" || type === "cashin";

export const documentHref = (
  customerId: string,
  type: CounterpartyDocumentType,
  documentId: string,
) => `/sales/customers/${customerId}/documents/${type}/${documentId}`;

/**
 * MoySklad vaqtini ("2026-10-15 10:57:00.000") "15.10.2026 10:57" ko'rinishiga
 * keltiradi. Date ga o'girilmaydi: vaqt MoySklad hisobi zonasida, brauzer
 * zonasiga siljimasin.
 */
export function formatMoyskladDateTime(value?: string | null): string {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  if (!match) return value || "—";

  const [, year, month, day, hour, minute] = match;
  return `${day}.${month}.${year} ${hour}:${minute}`;
}
