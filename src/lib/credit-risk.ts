import { formatDate, formatMoney } from "src/lib/formatters";
import type { Counterparty } from "src/types/counterparty.type";

/**
 * Optom mijozga nasiyaga mahsulot berish bo'yicha tavsiya.
 *
 * Faqat qarzdor mijozlar (balans < 0) baholanadi, oxirgi 3 oydagi
 * to'lovlar asosida (kalendar oylari bo'yicha):
 * - stop    — 3 oyda birorta ham to'lov yo'q: mahsulot bermagan ma'qul;
 * - good    — 3 oyda kamida 2 marta to'lagan, oxirgi to'lov 1 oy ichida
 *             va to'lovlar qarzdan kam emas: berish mumkin;
 * - caution — qolgan holatlar (kam to'laydi yoki qarzi to'lovlaridan ko'p).
 */
export type CreditRiskLevel = "good" | "caution" | "stop";

export type CreditRisk = {
  level: CreditRiskLevel;
  label: string;
  /** Sabablar — tooltip va mijoz sahifasida ko'rsatiladi. */
  reasons: string[];
};

/**
 * To'lovlar shu oylar bo'yicha baholanadi (2 ga o'zgartirish mumkin).
 * Backend'dagi RECENT_PAYMENTS_MONTHS dan katta bo'lmasin: backend shu
 * davrdagi to'lovlarni sanaydi.
 */
const RECENT_PAYMENTS_MONTHS = 3;
/** Oxirgi to'lov shuncha oy ichida bo'lsa — "yangi" to'lov. */
const FRESH_PAYMENT_MONTHS = 1;
const MIN_REGULAR_PAYMENTS = 2;

export const creditRiskLabels: Record<CreditRiskLevel, string> = {
  good: "Berish mumkin",
  caution: "Ehtiyot bo‘ling",
  stop: "Bermang",
};

/**
 * MoySklad vaqti ("YYYY-MM-DD HH:mm:ss.SSS") dan beri to'liq o'tgan kalendar
 * oylari: 10-sentabrdan 9-dekabrgacha — 2 oy, 10-dekabrgacha — 3 oy.
 */
const monthsSince = (moment: string, now: Date) => {
  const date = new Date(moment.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return null;

  const months =
    (now.getFullYear() - date.getFullYear()) * 12 +
    (now.getMonth() - date.getMonth()) -
    (now.getDate() < date.getDate() ? 1 : 0);

  return Math.max(months, 0);
};

const agoText = (months: number) =>
  months === 0 ? "1 oydan kam vaqt oldin" : `${months} oy oldin`;

export function getCreditRisk(
  customer: Pick<
    Counterparty,
    | "balance"
    | "lastPaymentDate"
    | "recentPaymentsCount"
    | "recentPaymentsSum"
  >,
  now = new Date(),
): CreditRisk | null {
  if (customer.balance >= 0) return null;

  const debt = -customer.balance;
  const lastPaymentMonths = customer.lastPaymentDate
    ? monthsSince(customer.lastPaymentDate, now)
    : null;
  // Backend oynasi kattaroq bo'lsa ham, bu yerda RECENT_PAYMENTS_MONTHS dan
  // eski oxirgi to'lov "to'lov yo'q" deb hisoblanadi.
  const hasRecentPayment =
    (customer.recentPaymentsCount ?? 0) > 0 &&
    (lastPaymentMonths === null || lastPaymentMonths < RECENT_PAYMENTS_MONTHS);
  const count = customer.recentPaymentsCount ?? 0;
  const paidSum = customer.recentPaymentsSum ?? 0;
  const lastPaymentText =
    customer.lastPaymentDate && lastPaymentMonths !== null
      ? `Oxirgi to‘lov: ${formatDate(customer.lastPaymentDate.replace(" ", "T"))} (${agoText(lastPaymentMonths)})`
      : null;

  if (!hasRecentPayment) {
    return {
      level: "stop",
      label: creditRiskLabels.stop,
      reasons: [
        `So‘nggi ${RECENT_PAYMENTS_MONTHS} oyda birorta ham to‘lov yo‘q`,
        lastPaymentText ?? "Oxirgi to‘lov uzoq vaqt oldin bo‘lgan",
        `Qarz: ${formatMoney(debt)} so‘m — mahsulot bermagan ma’qul`,
      ],
    };
  }

  const paidText = `So‘nggi ${RECENT_PAYMENTS_MONTHS} oyda ${count} marta to‘lagan (${formatMoney(paidSum)} so‘m)`;
  const warnings = [
    count < MIN_REGULAR_PAYMENTS && "To‘lovlar kam — faqat 1 marta",
    lastPaymentMonths !== null &&
      lastPaymentMonths >= FRESH_PAYMENT_MONTHS &&
      `${FRESH_PAYMENT_MONTHS} oydan ko‘p vaqtdan beri to‘lamagan`,
    paidSum < debt &&
      `Qarz (${formatMoney(debt)} so‘m) ${RECENT_PAYMENTS_MONTHS} oylik to‘lovlardan ko‘p`,
  ].filter((warning): warning is string => Boolean(warning));

  if (warnings.length === 0) {
    return {
      level: "good",
      label: creditRiskLabels.good,
      reasons: [
        paidText,
        ...(lastPaymentText ? [lastPaymentText] : []),
        "Qarzini muntazam yopib boradi",
      ],
    };
  }

  return {
    level: "caution",
    label: creditRiskLabels.caution,
    reasons: [
      paidText,
      ...(lastPaymentText ? [lastPaymentText] : []),
      ...warnings,
    ],
  };
}
