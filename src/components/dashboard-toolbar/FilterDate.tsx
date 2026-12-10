import { useSearchParams, usePathname, useRouter } from "next/navigation";
import { getMonthPeriods } from "src/data/dashboard-toolbar";
import { getDefaultDates, getMonthRange } from "src/lib/employee-profile-formatters";
import { PeriodFilter } from "./PeriodFilter";

const FilterDate = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const periods = getMonthPeriods();
  const defaultDates = getDefaultDates();
  const from = searchParams.get("from") ?? defaultDates.from;
  const to = searchParams.get("to") ?? defaultDates.to;
  const [periodYear, periodMonth] = from
    .slice(0, 7)
    .split("-")
    .map(Number);
  const fullMonthRange =
    Number.isFinite(periodYear) && Number.isFinite(periodMonth)
      ? getMonthRange(periodYear, periodMonth - 1)
      : null;
  const periodId =
    fullMonthRange && from === fullMonthRange.from && to === fullMonthRange.to
      ? from.slice(0, 7)
      : "";

  const handlePeriodChange = (periodId: string) => {
    const [year, month] = periodId.split("-").map(Number);
    const range = getMonthRange(year, month - 1);
    const params = new URLSearchParams(searchParams.toString());

    params.set("from", range.from);
    params.set("to", range.to);

    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  return (
    <section
      aria-label="Sana filtri"
      className="overflow-x-auto rounded-[14px] border border-[#dfe2e7] bg-white px-3.5 py-2.5"
    >
      <PeriodFilter
        periods={periods}
        value={periodId}
        onChange={handlePeriodChange}
      />
    </section>
  );
};

export default FilterDate;
