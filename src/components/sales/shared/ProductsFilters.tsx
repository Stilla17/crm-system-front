import { Search } from "lucide-react";
import type { FormEvent } from "react";
import { AppSelect } from "src/components/others/AppSelect";
import type {
  BranchProductAbcFilter,
  BranchProductFilter,
  BranchProductSort,
} from "src/types/moysklad.type";
import {
  ABC_FILTER_OPTIONS,
  ALL_GENRES,
  NO_GENRE,
  PRODUCT_FILTER_OPTIONS,
  PRODUCT_SORT_OPTIONS,
  STALE_DAY_OPTIONS,
  type StaleDays,
} from "./sales-constants";

export type ProductsFilterValues = {
  filter: BranchProductFilter;
  abcFilter: BranchProductAbcFilter;
  /** ALL_GENRES, NO_GENRE yoki MoySklad janri nomi. */
  genre: string;
  sort: BranchProductSort;
  staleDays: StaleDays;
};

type ProductsFiltersProps = {
  search: string;
  values: ProductsFilterValues;
  onSearch: (search: string) => void;
  /** O'zgargan filtr qiymati; sahifani 1 ga qaytarish chaqiruvchining ishi. */
  onChange: (changes: Partial<ProductsFilterValues>) => void;
  /**
   * "Sotilmagan" filtri va kunlar tanlovi. Nashriyotlarda kerak emas:
   * u yerda sotilmagan mahsulotlar ro'yxatga umuman chiqmaydi.
   */
  showStaleFilters?: boolean;
  /**
   * "Anchadan beri sotilmagan" uchun kunlar tanlovi. Umumiy mahsulotlarda
   * yashirilgan — u yerda doim standart (90 kun) ishlatiladi.
   */
  showStaleDays?: boolean;
  /** Janr variantlari (API javobidagi `genres`). */
  genres?: string[];
};

/** Mahsulotlar jadvali ustidagi qidiruv va filtrlar paneli. */
export function ProductsFilters({
  search,
  values,
  onSearch,
  onChange,
  showStaleFilters = true,
  showStaleDays = true,
  genres = [],
}: ProductsFiltersProps) {
  const hasStaleDays = showStaleFilters && showStaleDays;
  const gridClassName = !showStaleFilters
    ? "lg:w-150"
    : hasStaleDays
      ? "lg:w-155 xl:w-240 xl:grid-cols-5"
      : "lg:w-155 xl:w-192 xl:grid-cols-4";
  const genreOptions = [
    { value: ALL_GENRES, label: "Barcha janrlar" },
    ...genres.map((genre) => ({ value: genre, label: genre })),
    // Tanlangan janr ro'yxatda bo'lmasa ham tanlov ko'rinib tursin.
    ...(values.genre !== ALL_GENRES &&
    values.genre !== NO_GENRE &&
    !genres.includes(values.genre)
      ? [{ value: values.genre, label: values.genre }]
      : []),
    { value: NO_GENRE, label: "Janri kiritilmagan" },
  ];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSearch(String(formData.get("search") ?? "").trim());
  };

  return (
    <div className="flex flex-col gap-3 border-b border-[#e5e7eb] p-4 lg:flex-row lg:items-center">
      <form onSubmit={handleSubmit} className="flex min-w-0 flex-1 gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#9aa2ae]" />
          <input
            key={search}
            name="search"
            defaultValue={search}
            placeholder="Mahsulot nomi, kodi yoki artikuli"
            className="h-10 w-full rounded-[10px] border border-[#d9dee7] pl-9 pr-3 text-sm outline-none focus:border-[#e8622a] focus:ring-4 focus:ring-[#e8622a]/10"
          />
        </div>
        <button
          type="submit"
          className="h-10 rounded-[10px] bg-[#e8622a] px-4 text-sm font-semibold text-white hover:bg-[#cf5422]"
        >
          Qidirish
        </button>
      </form>

      <div className={`grid gap-2 sm:grid-cols-3 ${gridClassName}`}>
        {showStaleFilters && (
          <AppSelect<BranchProductFilter>
            value={values.filter}
            onChange={(filter) => onChange({ filter })}
            options={PRODUCT_FILTER_OPTIONS}
            className="h-10!"
          />
        )}
        <AppSelect<BranchProductAbcFilter>
          value={values.abcFilter}
          onChange={(abcFilter) => onChange({ abcFilter })}
          options={ABC_FILTER_OPTIONS}
          className="h-10!"
        />
        <AppSelect<string>
          value={values.genre}
          onChange={(genre) => onChange({ genre })}
          options={genreOptions}
          className="h-10!"
        />
        <AppSelect<BranchProductSort>
          value={values.sort}
          onChange={(sort) => onChange({ sort })}
          options={PRODUCT_SORT_OPTIONS}
          className="h-10!"
        />
        {hasStaleDays && (
          <AppSelect<`${StaleDays}`>
            value={`${values.staleDays}`}
            onChange={(staleDays) =>
              onChange({ staleDays: Number(staleDays) as StaleDays })
            }
            options={STALE_DAY_OPTIONS}
            disabled={values.filter !== "stale"}
            className="h-10!"
          />
        )}
      </div>
    </div>
  );
}
