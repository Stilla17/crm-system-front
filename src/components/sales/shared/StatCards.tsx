import { formatNumber } from "src/lib/formatters";

export type StatCardItem = {
  label: string;
  /** null/undefined bo'lsa "—" ko'rsatiladi. */
  value: number | null | undefined;
  /** Son yonidagi birlik, masalan "so‘m". */
  suffix?: string;
};

const GRID_COLUMNS: Record<number, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
};

/** Sahifa tepasidagi ko'rsatkich kartochkalari. */
export function StatCards({ items }: { items: StatCardItem[] }) {
  return (
    <div className={`grid gap-3 ${GRID_COLUMNS[items.length] ?? "sm:grid-cols-4"}`}>
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-[16px] border border-[#dfe2e7] bg-white p-4"
        >
          <p className="text-xs text-[#747d89]">{item.label}</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-[#20242a]">
            {formatNumber(item.value)}
            {item.suffix && item.value !== null && item.value !== undefined && (
              <span className="ml-1.5 text-sm font-medium text-[#7b8592]">
                {item.suffix}
              </span>
            )}
          </p>
        </div>
      ))}
    </div>
  );
}
