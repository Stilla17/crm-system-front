"use client";

import { CircleAlert, Info, LoaderCircle, TrendingUp } from "lucide-react";
import { useBranchAbcAnalysis } from "src/hooks/moysklad/useBranchAbcAnalysis";
import { formatMonth } from "src/lib/employee-profile-formatters";
import { formatMoney, formatNumber } from "src/lib/formatters";
import type { AbcGroupCode, MoyskladSalesType } from "src/types/moysklad.type";

const groupStyles: Record<
  AbcGroupCode,
  { card: string; badge: string }
> = {
  A: {
    card: "border-emerald-200 bg-emerald-50/55",
    badge: "bg-emerald-600 text-white",
  },
  B: {
    card: "border-amber-200 bg-amber-50/55",
    badge: "bg-amber-500 text-white",
  },
  C: {
    card: "border-rose-200 bg-rose-50/55",
    badge: "bg-rose-500 text-white",
  },
};

export function BranchAbcAnalysis({
  branchId,
  salesType = "all",
}: {
  branchId: string;
  salesType?: MoyskladSalesType;
}) {
  const { data, isLoading, isFetching, isError } = useBranchAbcAnalysis(
    branchId,
    salesType,
    Boolean(branchId),
  );

  if (isLoading) {
    return (
      <section className="flex min-h-24 items-center justify-center rounded-[18px] border border-[#dfe2e7] bg-white text-sm text-[#747d89]">
        <LoaderCircle className="mr-2 size-4 animate-spin" />
        ABC tahlili hisoblanmoqda...
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="flex items-start gap-3 rounded-[18px] border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
        <CircleAlert className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className="font-semibold">ABC tahlilini olib bo‘lmadi</p>
          <p className="mt-1 text-xs text-amber-800/80">
            Mahsulotlar jadvali ishlashda davom etadi. Sahifani yangilab qayta
            urinib ko‘ring.
          </p>
        </div>
      </section>
    );
  }

  const periodLabel =
    data.months.length > 0
      ? `${formatMonth(data.months[0])} – ${formatMonth(data.months[data.months.length - 1])}`
      : "Tugagan oylar";
  const explanation =
    `Har bir mahsulotning ${periodLabel} oralig‘idagi (joriy oy kirmaydi) ` +
    "oylik o‘rtacha sotuvi boshqa mahsulotlarniki bilan solishtiriladi; narxga " +
    "qaralmaydi. O‘rtacha mahsulot birinchi sotilgan oydan olinadi, shuning " +
    "uchun yangi mahsulot ham teng solishtiriladi. Oyiga eng ko‘p sotilganidan " +
    "boshlab: A — dastlabki 80%, B — keyingi 15%, C — qolgan 5% va sotilmaganlar.";

  return (
    <section className="rounded-[18px] border border-[#dfe2e7] bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 items-center gap-2">
          <TrendingUp className="size-4 shrink-0 text-[#26705a]" aria-hidden="true" />
          <h2 className="text-[15px] font-semibold text-[#20242a]">
            ABC tahlili
          </h2>
          <span className="rounded-full bg-[#f0f2f5] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#687385]">
            {periodLabel}
          </span>
          <span title={explanation} className="cursor-help text-[#9aa2ae]">
            <Info className="size-3.5" aria-label={explanation} />
          </span>
          {isFetching && (
            <LoaderCircle className="size-3.5 animate-spin text-[#7d8795]" />
          )}
        </div>
        <p className="text-xs text-[#747d89]">
          Sotilgan:{" "}
          <span className="font-semibold tabular-nums text-[#252a31]">
            {formatNumber(data.totalSoldQuantity)} dona
          </span>
        </p>
      </div>

      <div className="mt-3 grid gap-2 md:grid-cols-3">
        {data.groups.map((group) => {
          const styles = groupStyles[group.code];

          return (
            <article
              key={group.code}
              title={group.description}
              className={`flex items-center gap-3 rounded-[12px] border px-3 py-2.5 ${styles.card}`}
            >
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-[9px] text-[15px] font-bold ${styles.badge}`}
              >
                {group.code}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-[12px] font-semibold text-[#262b32]">
                    {formatNumber(group.productCount)} ta mahsulot
                  </p>
                  <span className="text-[15px] font-semibold tabular-nums text-[#252a31]">
                    {formatNumber(group.sharePercent)}%
                  </span>
                </div>
                <p
                  className="mt-0.5 truncate text-[11px] tabular-nums text-[#6f7a88]"
                  title={`${periodLabel}: jami ${formatNumber(group.soldQuantity)} dona; aylanma ≈ dona × joriy chakana narx`}
                >
                  Oyiga ≈ {formatNumber(Math.round(group.monthlySoldQuantity))}{" "}
                  dona · ≈ {formatMoney(group.turnover)} so‘m
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
