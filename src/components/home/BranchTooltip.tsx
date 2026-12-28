import { formatMoney, formatNumber } from "src/lib/formatters";
import { getProgress, type ChartRow } from "./sales-chart-utils";

const TOOLTIP_WIDTH = 220;

export type BranchTooltipState = {
  row: ChartRow;
  /** Langar nuqta (markaz va belgilar tepasi), diagramma konteyneriga nisbatan. */
  x: number;
  y: number;
  containerWidth: number;
} | null;

/** Diagrammadagi bo'lim ustiga kelganda chiqadigan to'liq qiymatlar. */
export function BranchTooltip({
  row,
  x,
  y,
  containerWidth,
}: NonNullable<BranchTooltipState>) {
  const progress = getProgress(row.result, row.plan);
  const remaining = Math.max(row.plan - row.result, 0);
  // Tooltip karta chetidan chiqib ketmasin
  const left = Math.min(
    Math.max(x - TOOLTIP_WIDTH / 2, 0),
    Math.max(containerWidth - TOOLTIP_WIDTH, 0),
  );

  const items: Array<[string, string]> = [
    ["Natija", `${formatMoney(row.result)} so‘m`],
    [
      "Oylik reja",
      row.plan > 0 ? `${formatMoney(row.plan)} so‘m` : "kiritilmagan",
    ],
    ["Bajarildi", progress === null ? "—" : `${progress}%`],
    ["Bajarilmagan", row.plan > 0 ? `${formatMoney(remaining)} so‘m` : "—"],
    [
      "Cheklar",
      row.checkCount > 0 ? `${formatNumber(row.checkCount)} ta` : "—",
    ],
  ];

  return (
    <div
      role="tooltip"
      className="pointer-events-none absolute z-10 rounded-[12px] bg-[#171b20] px-3.5 py-3 text-white shadow-[0_12px_32px_-12px_rgba(17,21,27,0.45)]"
      style={{
        width: TOOLTIP_WIDTH,
        left,
        top: Math.max(y, 0),
        transform: "translateY(calc(-100% - 10px))",
      }}
    >
      <p className="truncate text-[12px] font-semibold">{row.name}</p>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12px]">
        {items.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-[#a8b6c7]">{label}</dt>
            <dd className="text-right font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
