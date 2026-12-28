"use client";

import { CircleAlert, CircleCheck, TriangleAlert } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { useSalesCompanyId } from "src/hooks/companies/useSalesCompanyId";
import { useMoyskladBranches } from "src/hooks/moysklad/useMoyskladBranches";
import { getDefaultDates } from "src/lib/employee-profile-formatters";
import { useGetPublicCompanies } from "src/hooks/companies/useGetCompanies";
import { formatCompactMoney, formatMoney } from "src/lib/formatters";
import {
  getMoyskladSalesType,
  getVisibleBranches,
  splitVisibleBranches,
} from "src/lib/moysklad";
import { cn } from "src/lib/utils";
import { BranchTooltip, type BranchTooltipState } from "./BranchTooltip";
import { DailySalesChart } from "./DailySalesChart";
import {
  MIN_SLOT_WIDTH,
  PLAN_COLOR,
  PLOT_HEIGHT,
  RESULT_COLOR,
  getAxisTicks,
  getProgress,
  type ChartRow,
} from "./sales-chart-utils";

/** Diagrammada dastlab ko'rinadigan bo'limlar soni (qolgani "Barchasi"da). */
const INITIAL_GROUP_COUNT = 10;
/** Savdo ulushida alohida ko'rsatiladigan bo'limlar; qolgani "Boshqalar". */
const SHARE_TOP_COUNT = 5;
/** Kategoriya ranglari: rang-ko'rlik uchun tekshirilgan tartib, o'zgartirmang. */
const SHARE_COLORS = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac"];
const SHARE_OTHER_COLOR = "#c3c8d0";

/** Jadval bilan bir xil chegaralar: 80%+ yaxshi, 70–79% o'rtacha, qolgani past. */
function getProgressStatus(progress: number) {
  if (progress >= 80) {
    return {
      label: "Reja bajarilmoqda",
      icon: CircleCheck,
      fill: "#1f9d63",
      track: "#dff3e9",
      chip: "bg-[#e2f5ec] text-[#14774a]",
    };
  }

  if (progress >= 70) {
    return {
      label: "Rejaga yaqin",
      icon: TriangleAlert,
      fill: "#ee7a2b",
      track: "#fdeadd",
      chip: "bg-[#fdeee3] text-[#a94b0f]",
    };
  }

  return {
    label: "Rejadan orqada",
    icon: CircleAlert,
    fill: "#dd4939",
    track: "#fbe3e0",
    chip: "bg-[#fde8e3] text-[#b92314]",
  };
}

export function HomeSalesCharts() {
  const searchParams = useSearchParams();
  const defaultDates = getDefaultDates();
  const from = searchParams.get("from") ?? defaultDates.from;
  const to = searchParams.get("to") ?? defaultDates.to;
  // Pastdagi jadval bilan bir xil savdo turi: diagramma va jadval raqamlari mos tushadi.
  const salesType = getMoyskladSalesType(searchParams.get("type"));
  const { companyId, isReady } = useSalesCompanyId();
  const {
    data: branches = [],
    isLoading,
    isFetching,
    isError,
  } = useMoyskladBranches(from, to, salesType, companyId, isReady);
  // Nashriyot tanlansa filiallar o'rniga kunlik savdo grafigi ko'rsatiladi.
  const { data: companies = [] } = useGetPublicCompanies();
  const isPublisher =
    !!companyId &&
    companies.find((company) => company.id === companyId)?.type ===
      "publisher";

  if (isLoading || !isReady) return <ChartsSkeleton />;
  if (isError) return null;

  const isAllCompanies = !companyId;
  const unitLabel = isAllCompanies ? "Firmalar" : "Filiallar";
  const rows: ChartRow[] = getVisibleBranches(branches, companyId)
    .map((branch) => ({
      id: branch.id,
      name: branch.name,
      plan: Math.max(Number(branch.monthlyPlan ?? 0), 0),
      result: Math.max(Number(branch.result ?? 0), 0),
      checkCount: Number(branch.checkCount ?? 0),
    }))
    .sort((left, right) => right.result - left.result);
  // Firmaning o'z qatori ustunli diagrammada qoladi, lekin jadvaldagi "Jami"
  // kabi umumiy summa va ulushlarga qo'shilmaydi.
  const separateIds = new Set(
    splitVisibleBranches(branches, companyId).separate.map(({ id }) => id),
  );
  const totalRows = rows.filter((row) => !separateIds.has(row.id));

  return (
    <section
      aria-label="Savdo diagrammalari"
      className={cn(
        "mt-6 grid grid-cols-1 gap-3.5 transition-opacity lg:grid-cols-3",
        isFetching && "opacity-60",
      )}
    >
      {isPublisher ? (
        <DailySalesChart
          from={from}
          to={to}
          salesType={salesType}
          companyId={companyId}
          monthlyPlan={rows.reduce((total, row) => total + row.plan, 0)}
        />
      ) : (
        <PlanVsResultChart
          rows={rows}
          unitLabel={unitLabel}
          period={`${from} — ${to}`}
        />
      )}

      <div className="flex flex-col gap-3.5">
        <PlanCompletionCard rows={totalRows} />
        <SalesShareCard rows={totalRows} unitLabel={unitLabel} />
      </div>
    </section>
  );
}

function ChartCard({
  title,
  subtitle,
  action,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-[18px] border border-[#dfe2e7] bg-white p-5",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-[#20242a]">{title}</h2>
          {subtitle ? (
            <p className="mt-1 text-[12px] leading-5 text-[#747d89]">
              {subtitle}
            </p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                     Reja va natija: bo'limlar kesimida                      */
/* -------------------------------------------------------------------------- */

function PlanVsResultChart({
  rows,
  unitLabel,
  period,
}: {
  rows: ChartRow[];
  unitLabel: string;
  period: string;
}) {
  const [showAll, setShowAll] = useState(false);

  const visibleRows = showAll ? rows : rows.slice(0, INITIAL_GROUP_COUNT);
  const hiddenCount = rows.length - INITIAL_GROUP_COUNT;
  const maxValue = Math.max(
    0,
    ...visibleRows.map((row) => Math.max(row.plan, row.result)),
  );
  const ticks = getAxisTicks(maxValue);

  const legendKey = (color: string) => (
    <span
      aria-hidden="true"
      className="size-2.5 rounded-[3px]"
      style={{ backgroundColor: color }}
    />
  );

  const legend = (
    <div className="flex items-center gap-4 text-[12px] text-[#657186]">
      <span className="inline-flex items-center gap-1.5">
        {legendKey(PLAN_COLOR)}
        Oylik reja
      </span>
      <span className="inline-flex items-center gap-1.5">
        {legendKey(RESULT_COLOR)}
        Natija
      </span>
    </div>
  );

  return (
    <ChartCard
      title={`Reja va natija — ${unitLabel.toLowerCase()} bo‘yicha`}
      subtitle={`${period} · savdo natijasi kamayish tartibida`}
      action={legend}
      className="lg:col-span-2"
    >
      {rows.length === 0 ? (
        <p className="py-20 text-center text-[13px] text-[#747d89]">
          Tanlangan davr uchun ma’lumot topilmadi.
        </p>
      ) : (
        <PlanResultColumnsPlot rows={visibleRows} ticks={ticks} />
      )}

      {hiddenCount > 0 ? (
        <button
          type="button"
          onClick={() => setShowAll((current) => !current)}
          className="mt-3 h-8 cursor-pointer rounded-[8px] px-3 text-[12px] font-semibold text-[#e8622a] transition hover:bg-[#fcece6]"
        >
          {showAll
            ? "Kamroq ko‘rsatish"
            : `Barchasini ko‘rsatish (+${hiddenCount})`}
        </button>
      ) : null}
    </ChartCard>
  );
}

/** Reja va natija ustunlari yonma-yon (kitob do'konlari uchun). */
function PlanResultColumnsPlot({
  rows,
  ticks,
}: {
  rows: ChartRow[];
  ticks: number[];
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<BranchTooltipState>(null);

  const scaleMax = ticks[ticks.length - 1];
  const toPercent = (value: number) => (value / scaleMax) * 100;

  const showTooltip = (row: ChartRow, target: HTMLElement) => {
    const box = containerRef.current?.getBoundingClientRect();
    if (!box) return;

    const rect = target.getBoundingClientRect();
    const barsTop =
      rect.bottom -
      (toPercent(Math.max(row.plan, row.result)) / 100) * rect.height;

    setTooltip({
      row,
      x: rect.left + rect.width / 2 - box.left,
      y: barsTop - box.top,
      containerWidth: box.width,
    });
  };

  return (
    <div
      ref={containerRef}
      className="relative mt-5 flex"
      onPointerLeave={() => setTooltip(null)}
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
            style={{ bottom: `${toPercent(tick)}%` }}
          >
            {formatCompactMoney(tick)}
          </span>
        ))}
      </div>

      <div className="min-w-0 flex-1 overflow-x-auto pb-1">
        <div
          className="relative"
          style={{ minWidth: rows.length * MIN_SLOT_WIDTH }}
        >
          {/* Gorizontal to'r chiziqlari */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0"
            style={{ height: PLOT_HEIGHT }}
          >
            {ticks.map((tick) => (
              <div
                key={tick}
                className={cn(
                  "absolute inset-x-0 h-px",
                  tick === 0 ? "bg-[#d9dde3]" : "bg-[#f0f1f3]",
                )}
                style={{ bottom: `${toPercent(tick)}%` }}
              />
            ))}
          </div>

          <ul className="relative flex">
            {rows.map((row) => {
              const progress = getProgress(row.result, row.plan);
              const isActive = tooltip?.row.id === row.id;

              return (
                <li key={row.id} className="min-w-16 flex-1">
                  <div
                    tabIndex={0}
                    aria-label={`${row.name}: natija ${formatMoney(row.result)} so‘m, reja ${formatMoney(row.plan)} so‘m${progress === null ? "" : `, ${progress}%`}`}
                    onPointerEnter={(event) =>
                      showTooltip(row, event.currentTarget)
                    }
                    onFocus={(event) => showTooltip(row, event.currentTarget)}
                    onBlur={() => setTooltip(null)}
                    className={cn(
                      "flex items-end justify-center gap-0.5 rounded-t-[8px] outline-none transition-colors",
                      "focus-visible:ring-2 focus-visible:ring-[#ef6025]/30",
                      isActive && "bg-[#f6f7f9]",
                    )}
                    style={{ height: PLOT_HEIGHT }}
                  >
                    {/* Ustunlar: tepasi 4px yumaloq, asosi to'g'ri */}
                    <div
                      className="w-[clamp(8px,28%,20px)] rounded-t-[4px] transition-[height] duration-500 ease-out"
                      style={{
                        height: `${toPercent(row.plan)}%`,
                        backgroundColor: PLAN_COLOR,
                      }}
                    />
                    <div
                      className="w-[clamp(8px,28%,20px)] rounded-t-[4px] transition-[height] duration-500 ease-out"
                      style={{
                        height: `${toPercent(row.result)}%`,
                        backgroundColor: RESULT_COLOR,
                      }}
                    />
                  </div>

                  <div className="px-1 pt-2 text-center">
                    <p
                      title={row.name}
                      className={cn(
                        "truncate text-[11px] font-medium",
                        isActive ? "text-[#20242a]" : "text-[#5b6472]",
                      )}
                    >
                      {row.name}
                    </p>
                    <p className="text-[11px] tabular-nums text-[#9aa2ae]">
                      {progress === null ? "—" : `${progress}%`}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {tooltip ? <BranchTooltip {...tooltip} /> : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                   Reja bajarilishi: donut halqa (umumiy)                    */
/* -------------------------------------------------------------------------- */

const RING_SIZE = 132;
const RING_STROKE = 14;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function PlanCompletionCard({ rows }: { rows: ChartRow[] }) {
  const totalPlan = rows.reduce((total, row) => total + row.plan, 0);
  const totalResult = rows.reduce((total, row) => total + row.result, 0);
  const progress = getProgress(totalResult, totalPlan);
  const remaining = Math.max(totalPlan - totalResult, 0);
  const plannedCount = rows.filter((row) => row.plan > 0).length;
  const doneCount = rows.filter(
    (row) => row.plan > 0 && row.result >= row.plan,
  ).length;

  // Reja kiritilmagan bo'lsa karta umuman ko'rsatilmaydi.
  if (progress === null) return null;

  const status = getProgressStatus(progress);
  const StatusIcon = status.icon;
  const filled = Math.min(progress, 100) / 100;

  const stats: Array<[string, number]> = [
    ["Natija", totalResult],
    ["Reja", totalPlan],
    ["Qolgan", remaining],
  ];

  return (
    <ChartCard
      title="Reja bajarilishi"
      action={
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium",
            status.chip,
          )}
        >
          <StatusIcon aria-hidden="true" className="size-3.5" />
          {status.label}
        </span>
      }
    >
      <div className="mt-4 flex items-center gap-5">
        <div
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(progress, 100)}
          aria-label={`Umumiy reja bajarilishi: ${progress}%`}
          className="relative shrink-0"
          style={{ width: RING_SIZE, height: RING_SIZE }}
        >
          <svg
            width={RING_SIZE}
            height={RING_SIZE}
            viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              stroke={status.track}
              strokeWidth={RING_STROKE}
            />
            {filled > 0 ? (
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                stroke={status.fill}
                strokeWidth={RING_STROKE}
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={RING_CIRCUMFERENCE * (1 - filled)}
                className="transition-[stroke-dashoffset] duration-700 ease-out"
              />
            ) : null}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[30px] font-semibold leading-none tracking-[-0.04em] text-[#11151b]">
              {progress}%
            </span>
            <span className="mt-1 text-[11px] text-[#8b94a2]">bajarildi</span>
          </div>
        </div>

        <dl className="flex min-w-0 flex-1 flex-col gap-2.5 text-[12px]">
          {stats.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-[#8b94a2]">{label}</dt>
              <dd
                title={`${formatMoney(value)} so‘m`}
                className="truncate text-[15px] font-semibold text-[#20242a]"
              >
                {formatCompactMoney(value)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="mt-4 border-t border-[#eceef1] pt-3 text-[12px] text-[#747d89]">
        Rejani to‘liq bajargan:{" "}
        <span className="font-semibold text-[#20242a]">
          {doneCount} / {plannedCount}
        </span>
      </p>
    </ChartCard>
  );
}

/* -------------------------------------------------------------------------- */
/*                               Savdo ulushi                                 */
/* -------------------------------------------------------------------------- */

function SalesShareCard({
  rows,
  unitLabel,
}: {
  rows: ChartRow[];
  unitLabel: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const total = rows.reduce((sum, row) => sum + row.result, 0);

  const withSales = rows.filter((row) => row.result > 0);
  const top = withSales.slice(0, SHARE_TOP_COUNT);
  const rest = withSales.slice(SHARE_TOP_COUNT);
  const restTotal = rest.reduce((sum, row) => sum + row.result, 0);

  const parts = [
    ...top.map((row, index) => ({
      id: row.id,
      name: row.name,
      value: row.result,
      color: SHARE_COLORS[index],
    })),
    ...(restTotal > 0
      ? [
          {
            id: "__other",
            name: `Boshqalar (${rest.length})`,
            value: restTotal,
            color: SHARE_OTHER_COLOR,
          },
        ]
      : []),
  ].map((part) => ({ ...part, share: total > 0 ? part.value / total : 0 }));

  const formatShare = (share: number) =>
    `${new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: 1 }).format(share * 100)}%`;

  return (
    <ChartCard
      title="Savdo ulushi"
      subtitle={`${unitLabel} jami savdodagi ulushi`}
      className="flex-1"
    >
      {parts.length === 0 ? (
        <p className="mt-4 text-[13px] text-[#747d89]">Savdo qayd etilmagan.</p>
      ) : (
        <>
          <div
            role="img"
            aria-label={parts
              .map((part) => `${part.name}: ${formatShare(part.share)}`)
              .join(", ")}
            className="mt-4 flex h-2 gap-0.5 overflow-hidden rounded-full"
          >
            {parts.map((part) => (
              <div
                key={part.id}
                title={`${part.name}: ${formatShare(part.share)}`}
                onPointerEnter={() => setActiveId(part.id)}
                onPointerLeave={() => setActiveId(null)}
                className="h-full transition-opacity"
                style={{
                  width: `${part.share * 100}%`,
                  backgroundColor: part.color,
                  opacity: activeId && activeId !== part.id ? 0.3 : 1,
                }}
              />
            ))}
          </div>

          <ul className="mt-3 flex flex-col">
            {parts.map((part) => (
              <li
                key={part.id}
                onPointerEnter={() => setActiveId(part.id)}
                onPointerLeave={() => setActiveId(null)}
                className={cn(
                  "grid grid-cols-[8px_minmax(0,1fr)_auto_44px] items-center gap-2 rounded-[6px] px-1 py-1.5 text-[12px] transition-colors",
                  activeId === part.id && "bg-[#fafbfc]",
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-2 rounded-[2px]"
                  style={{ backgroundColor: part.color }}
                />
                <span title={part.name} className="truncate text-[#2a2e34]">
                  {part.name}
                </span>
                <span className="tabular-nums text-[#8b94a2]">
                  {formatCompactMoney(part.value)}
                </span>
                <span className="text-right font-semibold tabular-nums text-[#20242a]">
                  {formatShare(part.share)}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </ChartCard>
  );
}

function ChartsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mt-6 grid grid-cols-1 gap-3.5 lg:grid-cols-3"
    >
      <div className="h-[380px] animate-pulse rounded-[18px] border border-[#dfe2e7] bg-white lg:col-span-2" />
      <div className="flex flex-col gap-3.5">
        <div className="h-[220px] animate-pulse rounded-[18px] border border-[#dfe2e7] bg-white" />
        <div className="h-[166px] animate-pulse rounded-[18px] border border-[#dfe2e7] bg-white" />
      </div>
    </div>
  );
}
