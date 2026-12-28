"use client";

import { LoaderCircle } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useDailySales } from "src/hooks/moysklad/useDailySales";
import {
  formatCompactMoney,
  formatMoney,
  formatNumber,
} from "src/lib/formatters";
import { cn } from "src/lib/utils";
import type { MoyskladSalesType } from "src/types/moysklad.type";
import {
  PLAN_LINE_COLOR,
  PLOT_HEIGHT,
  RESULT_COLOR,
  getAxisTicks,
  getSmoothPath,
} from "./sales-chart-utils";

/** X o'qidagi sana yorliqlari orasidagi eng kichik masofa (px). */
const MIN_LABEL_SPACING = 34;
const TOOLTIP_WIDTH = 190;

const dayLabelFormatter = new Intl.DateTimeFormat("uz-UZ", {
  day: "numeric",
  month: "long",
  weekday: "short",
  timeZone: "UTC",
});

function toUtcDate(date: string) {
  return new Date(`${date}T00:00:00Z`);
}

/** Oy kunlari soni: oylik rejani kunlik rejaga aylantirish uchun. */
function getDaysInMonth(date: string) {
  const day = toUtcDate(date);
  return new Date(
    Date.UTC(day.getUTCFullYear(), day.getUTCMonth() + 1, 0),
  ).getUTCDate();
}

type Props = {
  from: string;
  to: string;
  salesType: MoyskladSalesType;
  companyId?: string;
  /** Tanlangan davrdagi bo'limlar oylik rejalari yig'indisi. */
  monthlyPlan: number;
};

/**
 * Kunlik savdo: to'lqinli chiziq + yumshoq maydon (nashriyotlar uchun).
 * Kursor eng yaqin kunga "yopishadi", tooltip shu kun savdosini ko'rsatadi.
 */
export function DailySalesChart({
  from,
  to,
  salesType,
  companyId,
  monthlyPlan,
}: Props) {
  const gradientId = `daily-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const plotRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const {
    data: days = [],
    isLoading,
    isFetching,
    isError,
  } = useDailySales(from, to, salesType, companyId);

  // Diagramma kengligi kartaga moslashadi.
  useEffect(() => {
    const element = plotRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const total = days.reduce((sum, day) => sum + day.result, 0);
  const dailyAverage = days.length > 0 ? total / days.length : 0;
  const dailyPlan = monthlyPlan > 0 ? monthlyPlan / getDaysInMonth(from) : 0;
  const peakIndex = days.reduce(
    (best, day, index) => (day.result > (days[best]?.result ?? 0) ? index : best),
    0,
  );

  const ticks = getAxisTicks(
    Math.max(dailyPlan, ...days.map((day) => day.result), 0),
  );
  const scaleMax = ticks[ticks.length - 1];
  const slot = days.length > 0 ? width / days.length : 0;
  const toX = (index: number) => slot * (index + 0.5);
  const toY = (value: number) => PLOT_HEIGHT * (1 - value / scaleMax);

  const points = days.map((day, index) => ({
    x: toX(index),
    y: toY(day.result),
  }));
  const linePath = getSmoothPath(points);
  const areaPath =
    points.length > 1
      ? `${linePath}L${points[points.length - 1].x},${PLOT_HEIGHT}L${points[0].x},${PLOT_HEIGHT}Z`
      : "";
  const labelEvery = Math.max(1, Math.ceil(MIN_LABEL_SPACING / (slot || 1)));
  const spansMonths = from.slice(0, 7) !== to.slice(0, 7);

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (days.length === 0) return;
    const box = event.currentTarget.getBoundingClientRect();
    setActiveIndex(
      Math.min(
        Math.max(Math.floor((event.clientX - box.left) / slot), 0),
        days.length - 1,
      ),
    );
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();

    const step = event.key === "ArrowRight" ? 1 : -1;
    setActiveIndex((current) =>
      current === null
        ? 0
        : Math.min(Math.max(current + step, 0), days.length - 1),
    );
  };

  const activeDay = activeIndex === null ? null : days[activeIndex];
  // Tooltip kursor chizig'ining o'ng tomonida, chetga yaqinlashsa chapga o'tadi.
  const tooltipLeft =
    activeIndex === null
      ? 0
      : toX(activeIndex) + 12 + TOOLTIP_WIDTH > width
        ? toX(activeIndex) - 12 - TOOLTIP_WIDTH
        : toX(activeIndex) + 12;

  return (
    <div className="min-w-0 rounded-[18px] border border-[#dfe2e7] bg-white p-5 lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-[#20242a]">
            Kunlik savdo
          </h2>
          <p className="mt-1 text-[12px] leading-5 text-[#747d89]">
            {from} — {to} · har bir kun savdo natijasi
          </p>
        </div>

        {days.length > 0 ? (
          <dl className="flex gap-5 text-[12px]">
            <div>
              <dt className="text-[#8b94a2]">Kunlik o‘rtacha</dt>
              <dd className="mt-0.5 font-semibold text-[#20242a]">
                {formatCompactMoney(dailyAverage)}
              </dd>
            </div>
            {total > 0 ? (
              <div>
                <dt className="text-[#8b94a2]">Eng yuqori kun</dt>
                <dd className="mt-0.5 font-semibold text-[#20242a]">
                  {formatCompactMoney(days[peakIndex].result)}
                  <span className="ml-1 font-normal text-[#8b94a2]">
                    ({toUtcDate(days[peakIndex].date).getUTCDate()}-kun)
                  </span>
                </dd>
              </div>
            ) : null}
          </dl>
        ) : null}
      </div>

      <div
        className={cn(
          "relative mt-5 flex transition-opacity",
          isFetching && !isLoading && "opacity-60",
        )}
      >
        {/* Y o'qi belgilari */}
        <div
          aria-hidden="true"
          className="relative w-14 shrink-0"
          style={{ height: PLOT_HEIGHT }}
        >
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-2 translate-y-1/2 text-[11px] tabular-nums text-[#9aa2ae]"
              style={{ bottom: `${(tick / scaleMax) * 100}%` }}
            >
              {formatCompactMoney(tick)}
            </span>
          ))}
        </div>

        <div
          ref={plotRef}
          tabIndex={0}
          role="group"
          aria-label="Kunlik savdo diagrammasi. Kunlar orasida o‘ng va chap tugmalar bilan yuring."
          onKeyDown={handleKeyDown}
          onBlur={() => setActiveIndex(null)}
          onPointerLeave={() => setActiveIndex(null)}
          className="relative min-w-0 flex-1 rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-[#ef6025]/30"
        >
          {isLoading ? (
            <div
              className="flex items-center justify-center text-[13px] text-[#747d89]"
              style={{ height: PLOT_HEIGHT + 28 }}
            >
              <LoaderCircle className="mr-2 size-4 animate-spin" />
              Kunlik savdo yuklanmoqda...
            </div>
          ) : isError ? (
            <p
              className="flex items-center justify-center text-[13px] text-[#747d89]"
              style={{ height: PLOT_HEIGHT + 28 }}
            >
              Kunlik savdoni olib bo‘lmadi.
            </p>
          ) : width > 0 && days.length > 0 ? (
            <>
              <svg
                width={width}
                height={PLOT_HEIGHT}
                overflow="visible"
                onPointerMove={handlePointerMove}
                className="block"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={RESULT_COLOR} stopOpacity={0.2} />
                    <stop offset="100%" stopColor={RESULT_COLOR} stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                {ticks.map((tick) => (
                  <line
                    key={tick}
                    x1={0}
                    x2={width}
                    y1={toY(tick)}
                    y2={toY(tick)}
                    stroke={tick === 0 ? "#d9dde3" : "#f0f1f3"}
                    strokeWidth={1}
                    shapeRendering="crispEdges"
                  />
                ))}

                {/* Kunlik reja: oylik reja / oy kunlari */}
                {dailyPlan > 0 ? (
                  <g>
                    <line
                      x1={0}
                      x2={width}
                      y1={toY(dailyPlan)}
                      y2={toY(dailyPlan)}
                      stroke={PLAN_LINE_COLOR}
                      strokeWidth={1.5}
                    />
                    <text
                      x={width - 4}
                      y={toY(dailyPlan) - 6}
                      textAnchor="end"
                      className="fill-[#657186] text-[11px]"
                    >
                      Kunlik reja · {formatCompactMoney(dailyPlan)}
                    </text>
                  </g>
                ) : null}

                {activeIndex !== null ? (
                  <line
                    x1={toX(activeIndex)}
                    x2={toX(activeIndex)}
                    y1={0}
                    y2={PLOT_HEIGHT}
                    stroke="#c9ced6"
                    strokeWidth={1}
                    shapeRendering="crispEdges"
                  />
                ) : null}

                {areaPath ? (
                  <path d={areaPath} fill={`url(#${gradientId})`} />
                ) : null}
                <path
                  d={linePath}
                  fill="none"
                  stroke={RESULT_COLOR}
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Eng yuqori kun belgisi (kursor boshqa kunda bo'lsa) */}
                {total > 0 && activeIndex !== peakIndex ? (
                  <circle
                    cx={toX(peakIndex)}
                    cy={toY(days[peakIndex].result)}
                    r={4}
                    fill={RESULT_COLOR}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                ) : null}

                {activeDay && activeIndex !== null ? (
                  <circle
                    cx={toX(activeIndex)}
                    cy={toY(activeDay.result)}
                    r={5.5}
                    fill={RESULT_COLOR}
                    stroke="#fff"
                    strokeWidth={2}
                  />
                ) : null}

                {/* Butun maydon kursor uchun nishon */}
                <rect width={width} height={PLOT_HEIGHT} fill="transparent" />
              </svg>

              {/* X o'qi: sanalar, joy yetadigan oraliqda */}
              <div aria-hidden="true" className="relative h-7">
                {days.map((day, index) =>
                  index % labelEvery === 0 ? (
                    <span
                      key={day.date}
                      className={cn(
                        "absolute top-2 -translate-x-1/2 text-[11px] tabular-nums",
                        index === activeIndex
                          ? "font-semibold text-[#20242a]"
                          : "text-[#9aa2ae]",
                      )}
                      style={{ left: toX(index) }}
                    >
                      {spansMonths
                        ? `${day.date.slice(8, 10)}.${day.date.slice(5, 7)}`
                        : toUtcDate(day.date).getUTCDate()}
                    </span>
                  ) : null,
                )}
              </div>

              {activeDay && activeIndex !== null ? (
                <div
                  role="tooltip"
                  className="pointer-events-none absolute top-0 z-10 rounded-[12px] bg-[#171b20] px-3.5 py-3 text-white shadow-[0_12px_32px_-12px_rgba(17,21,27,0.45)]"
                  style={{ width: TOOLTIP_WIDTH, left: tooltipLeft }}
                >
                  <p className="text-[12px] font-semibold first-letter:uppercase">
                    {dayLabelFormatter.format(toUtcDate(activeDay.date))}
                  </p>
                  <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[12px]">
                    <dt className="text-[#a8b6c7]">Savdo</dt>
                    <dd className="text-right font-semibold tabular-nums">
                      {formatMoney(activeDay.result)} so‘m
                    </dd>
                    {dailyPlan > 0 ? (
                      <>
                        <dt className="text-[#a8b6c7]">Kunlik reja</dt>
                        <dd className="text-right font-semibold tabular-nums">
                          {Math.round((activeDay.result / dailyPlan) * 100)}%
                        </dd>
                      </>
                    ) : null}
                    <dt className="text-[#a8b6c7]">Cheklar</dt>
                    <dd className="text-right font-semibold tabular-nums">
                      {activeDay.checkCount > 0
                        ? `${formatNumber(activeDay.checkCount)} ta`
                        : "—"}
                    </dd>
                  </dl>
                </div>
              ) : null}
            </>
          ) : (
            <div style={{ height: PLOT_HEIGHT + 28 }} />
          )}
        </div>
      </div>
    </div>
  );
}
