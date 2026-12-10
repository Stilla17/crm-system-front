import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { formatMonth } from "src/lib/employee-profile-formatters";
import { formatNumber } from "src/lib/formatters";
import { cn } from "src/lib/utils";

type MonthlySalesCellProps = {
  month: string;
  quantity: number;
  /** Oldingi oy (jadvaldagi chap ustun); birinchi oy uchun berilmaydi. */
  previous?: { month: string; quantity: number };
};

/** Oldingi oyga nisbatan o'zgarish: belgi, rang va izoh. */
function getTrend(quantity: number, previous?: MonthlySalesCellProps["previous"]) {
  if (!previous || (quantity === 0 && previous.quantity === 0)) return null;

  const comparison = `${formatMonth(previous.month)}: ${formatNumber(previous.quantity)} → ${formatNumber(quantity)}`;

  if (quantity === previous.quantity) {
    return { direction: "same" as const, label: `O‘zgarmadi (${comparison})` };
  }

  const direction = quantity > previous.quantity ? ("up" as const) : ("down" as const);
  const change =
    previous.quantity === 0
      ? "oldingi oyda sotilmagan"
      : `${direction === "up" ? "+" : "−"}${Math.round((Math.abs(quantity - previous.quantity) / previous.quantity) * 100)}%`;

  return {
    direction,
    label: `${direction === "up" ? "Ko‘tarildi" : "Tushdi"}: ${change} (${comparison})`,
  };
}

const TREND_STYLES = {
  up: { Icon: ArrowUpRight, className: "text-[#16a34a]" },
  down: { Icon: ArrowDownRight, className: "text-[#dc2626]" },
  same: { Icon: Minus, className: "text-[#9aa2ae]" },
};

export function MonthlySalesCell({ month, quantity, previous }: MonthlySalesCellProps) {
  const trend = getTrend(quantity, previous);
  const style = trend ? TREND_STYLES[trend.direction] : null;

  return (
    <td className="px-4 py-3 text-right tabular-nums">
      <span
        className="inline-flex items-center justify-end gap-1"
        title={trend?.label ?? `${formatMonth(month)}: ${formatNumber(quantity)} dona`}
      >
        {formatNumber(quantity)}
        {/* Belgi bo'lmasa ham joy saqlanadi, sonlar bir qatorda tursin. */}
        {style ? (
          <style.Icon aria-hidden="true" className={cn("size-3.5 shrink-0", style.className)} />
        ) : (
          <span aria-hidden="true" className="size-3.5 shrink-0" />
        )}
        {trend && <span className="sr-only">{trend.label}</span>}
      </span>
    </td>
  );
}
