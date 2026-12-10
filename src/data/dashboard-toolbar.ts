import type { PeriodOption } from "src/types/dashboard-toolbar";
import { getCurrentMonth } from "src/lib/employee-profile-formatters";

const MONTH_LABELS = [
  "Yan",
  "Fev",
  "Mart",
  "Apr",
  "May",
  "Iyun",
  "Iyul",
  "Avg",
  "Sen",
  "Okt",
  "Noy",
  "Dek",
] as const;

export const getMonthPeriods = (): PeriodOption[] => {
  const currentMonth = getCurrentMonth();
  const [year] = currentMonth.split("-");

  return MONTH_LABELS.map((label, monthIndex) => {
    const month = String(monthIndex + 1).padStart(2, "0");
    const id = `${year}-${month}`;

    return {
      id,
      label,
      disabled: id > currentMonth,
    };
  });
};

export const toolbarExcludedRoutes = [
  "/data-entry",
  "/tasks",
  "/dictionary",
  "/profile",
  // Ombor bitta, kompaniya filtri unga ta'sir qilmaydi.
  "/sklad",
];
