import {
  ArrowDownAZ,
  ArrowDownWideNarrow,
  ArrowUpNarrowWide,
  CalendarClock,
  TrendingUp,
} from "lucide-react";
import type { SelectOption } from "src/components/others/AppSelect";
import type {
  AbcGroupCode,
  BranchProductAbcFilter,
  BranchProductFilter,
  BranchProductSort,
} from "src/types/moysklad.type";

export type StaleDays = 30 | 60 | 90;

export const PRODUCTS_PAGE_LIMIT = 20;

export const PRODUCT_SORT_OPTIONS: readonly SelectOption<BranchProductSort>[] =
  [
    { value: "stock_desc", label: "Omborda eng ko‘p", icon: ArrowDownWideNarrow },
    { value: "sales_desc", label: "Eng ko‘p sotilgan", icon: TrendingUp },
    { value: "last_sold_asc", label: "Eng eski sotuv", icon: CalendarClock },
    { value: "stock_asc", label: "Omborda eng kam", icon: ArrowUpNarrowWide },
    { value: "name_asc", label: "Nomi bo‘yicha", icon: ArrowDownAZ },
  ];

export const PRODUCT_FILTER_OPTIONS: readonly SelectOption<BranchProductFilter>[] =
  [
    { value: "all", label: "Barcha mahsulotlar" },
    { value: "stale", label: "Anchadan beri sotilmagan" },
    { value: "never_sold", label: "90 kunda sotilmagan" },
  ];

export const ABC_FILTER_OPTIONS: readonly SelectOption<BranchProductAbcFilter>[] =
  [
    { value: "all", label: "Barcha ABC toifalar" },
    { value: "A", label: "A" },
    { value: "B", label: "B" },
    { value: "C", label: "C" },
  ];

/** Janr filtri: hammasi (API'ga yuborilmaydi). */
export const ALL_GENRES = "all";
/** Janr filtri: janri kiritilmaganlar (backend NO_GENRE_FILTER bilan bir xil). */
export const NO_GENRE = "none";

/** Janr filtri qiymati -> API parametri (hammasi bo'lsa yuborilmaydi). */
export function toGenreParam(genre: string): string | undefined {
  return genre === ALL_GENRES ? undefined : genre;
}

export const STALE_DAY_OPTIONS: readonly SelectOption<`${StaleDays}`>[] = [
  { value: "30", label: "30 kun" },
  { value: "60", label: "60 kun" },
  { value: "90", label: "90 kun" },
];

/** ABC toifalar ranglari: belgi, progress bar va kartochkalarda ishlatiladi. */
export const ABC_COLORS: Record<
  AbcGroupCode,
  { badge: string; dot: string }
> = {
  A: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dot: "bg-emerald-500",
  },
  B: {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  },
  C: {
    badge: "border-rose-200 bg-rose-50 text-rose-800",
    dot: "bg-rose-500",
  },
};

export function parseStaleDays(value: string | null | undefined): StaleDays {
  return value === "30" || value === "60" ? Number(value) as StaleDays : 90;
}
