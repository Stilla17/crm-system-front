"use client";

import { ChevronRight, Download, LoaderCircle, Save } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { useGetCompanies } from "src/hooks/companies/useGetCompanies";
import { useSalesCompanyId } from "src/hooks/companies/useSalesCompanyId";
import { useMoyskladBranches } from "src/hooks/moysklad/useMoyskladBranches";
import { useSaveBranchPlan } from "src/hooks/moysklad/useSaveBranchPlan";
import { getDefaultDates } from "src/lib/employee-profile-formatters";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AppSelect, type SelectOption } from "src/components/others/AppSelect";

import { getMoyskladSalesType, splitVisibleBranches } from "src/lib/moysklad";
import { exportSalesPlanExcel } from "src/lib/export-sales-plan-excel";
import { getBranchSlug } from "src/lib/branch-slug";
import { formatMoney, formatNumber } from "src/lib/formatters";
import { AbcBadge } from "src/components/sales/shared/AbcBadge";
import { ABC_FILTER_OPTIONS } from "src/components/sales/shared/sales-constants";
import type {
  AbcGroupCode,
  MoyskladBranch,
  MoyskladSalesType,
} from "src/types/moysklad.type";

type SalesPlanItem = {
  id: string;
  department: string;
  type: string;
  hasProductDetails: boolean;
  monthlyPlan: number;
  result: number;
  checkCount: number;
  averageCheck: number;
  abcClass: AbcGroupCode;
};

/** ABC toifasi faqat o'zaro taqqoslanadigan qatorlarda bo'ladi. */
type SalesPlanRow = Omit<SalesPlanItem, "abcClass"> & {
  abcClass?: AbcGroupCode;
};

type BranchAbcFilter = "all" | AbcGroupCode;

const SALES_TYPE_OPTIONS: readonly SelectOption<MoyskladSalesType>[] = [
  { value: "all", label: "Все" },
  { value: "shipment", label: "Отгрузка" },
  { value: "retail", label: "Продажа" },
];

function getProgress(result: number, plan: number) {
  if (plan <= 0) return 0;

  return Math.round((result / plan) * 100);
}

/**
 * Bajarilish rangi oraliqlari:
 *   0–69%   qizil
 *   70–79%  to'q sariq (orange)
 *   80%+    yashil
 */
function getProgressColor(progress: number) {
  if (progress >= 80) return "bg-[#1f9d63]";
  if (progress >= 70) return "bg-[#ee7a2b]";

  return "bg-[#dd4939]";
}

function getBranchAbcClasses(
  items: Array<Pick<SalesPlanItem, "id" | "result">>,
) {
  const rankedItems = [...items].sort(
    (left, right) => right.result - left.result,
  );
  const totalResult = rankedItems.reduce(
    (total, item) => total + Math.max(item.result, 0),
    0,
  );
  const classes = new Map<string, AbcGroupCode>();
  let cumulativeResult = 0;

  for (const item of rankedItems) {
    const cumulativeBefore =
      totalResult > 0 ? cumulativeResult / totalResult : 1;
    const abcClass: AbcGroupCode =
      totalResult === 0
        ? "C"
        : cumulativeBefore < 0.8
          ? "A"
          : cumulativeBefore < 0.95
            ? "B"
            : "C";

    classes.set(item.id, abcClass);
    cumulativeResult += Math.max(item.result, 0);
  }

  return classes;
}

export function SalesPlanTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const salesType = getMoyskladSalesType(searchParams.get("type"));
  const abcFilterValue = searchParams.get("branchAbcClass") ?? "all";
  const abcFilter = ABC_FILTER_OPTIONS.some(
    (option) => option.value === abcFilterValue,
  )
    ? (abcFilterValue as BranchAbcFilter)
    : "all";
  const { companyId, isReady } = useSalesCompanyId();
  const defaultDates = getDefaultDates();
  const from = searchParams.get("from") ?? defaultDates.from;
  const to = searchParams.get("to") ?? defaultDates.to;
  const {
    data: branches = [],
    isLoading,
    isFetching,
    isError,
  } = useMoyskladBranches(from, to, salesType, companyId, isReady);
  // "Hammasi" tanlanganda faqat firmalar (MoySklad tashkilotlari) ko'rsatiladi,
  // aniq kompaniya tanlanganda esa uning filiallari. Firmaning o'z qatori tepada
  // alohida turadi: ABC taqqoslash va "Jami"ga kirmaydi.
  const isAllCompanies = !companyId;
  const { separate: separateBranches, main: visibleBranches } =
    splitVisibleBranches(branches, companyId);
  const unitLabel = isAllCompanies ? "firma" : "filial";
  // Firma -> kompaniya mosligi uchun MoySklad tashkilotlari kerak (faqat to'liq ro'yxatda bor).
  const { data: companies = [] } = useGetCompanies(isAllCompanies);

  // "Hammasi"da firma qatori bosilsa, shu firma (kompaniya) tanlanib, uning
  // filiallari ochiladi; aks holda filial/firma mahsulotlari sahifasiga o'tiladi.
  const getRowHref = (item: Pick<SalesPlanItem, "id" | "department">) => {
    const company = isAllCompanies
      ? companies.find((candidate) =>
          candidate.moyskladOrganizationIds?.includes(item.id),
        )
      : undefined;

    if (company) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("companyId", company.id);
      return `${pathname}?${params.toString()}`;
    }

    return `/sales/branches/${getBranchSlug(item.department)}?${searchParams.toString()}`;
  };

  const toSalesPlanRow = (
    branch: MoyskladBranch,
  ): Omit<SalesPlanItem, "abcClass"> => ({
    id: branch.id,
    department: branch.name,
    type: branch.entityType === "organization" ? "Firma" : "Filial",
    hasProductDetails: branch.hasProductDetails,
    monthlyPlan: Number(branch.monthlyPlan ?? 0),
    result: Number(branch.result ?? 0),
    checkCount: Number(branch.checkCount ?? 0),
    averageCheck: Number(branch.averageCheck ?? 0),
  });
  const separateItems: SalesPlanRow[] = separateBranches.map(toSalesPlanRow);
  const unclassifiedSalesPlanItems = visibleBranches.map(toSalesPlanRow);
  const branchAbcClasses = getBranchAbcClasses(unclassifiedSalesPlanItems);
  const salesPlanItems: SalesPlanItem[] = unclassifiedSalesPlanItems.map(
    (item) => ({
      ...item,
      abcClass: branchAbcClasses.get(item.id) ?? "C",
    }),
  );
  // Tartib: avval A, keyin B, keyin C; har toifa ichida savdosi kattasi tepada.
  const filteredSalesPlanItems = salesPlanItems
    .filter((item) => abcFilter === "all" || item.abcClass === abcFilter)
    .sort(
      (left, right) =>
        left.abcClass.localeCompare(right.abcClass) ||
        right.result - left.result,
    );

  const totals = filteredSalesPlanItems.reduce(
    (total, item) => ({
      monthlyPlan: total.monthlyPlan + item.monthlyPlan,
      result: total.result + item.result,
      checkCount: total.checkCount + item.checkCount,
      // Jami o'rtacha chek = qatorlar o'rtacha cheklari yig'indisi.
      averageCheck: total.averageCheck + item.averageCheck,
    }),
    {
      monthlyPlan: 0,
      result: 0,
      checkCount: 0,
      averageCheck: 0,
    },
  );
  const totalAverageCheck = totals.averageCheck;

  const totalRemaining = Math.max(totals.monthlyPlan - totals.result, 0);

  const totalProgress = getProgress(totals.result, totals.monthlyPlan);

  const month = from.slice(0, 7);
  const [draftPlans, setDraftPlans] = useState<Record<string, string>>({});
  const [savingBranchIds, setSavingBranchIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [isExporting, setIsExporting] = useState(false);
  const savePlan = useSaveBranchPlan(from, to, salesType, companyId);

  const handleExportExcel = async () => {
    try {
      setIsExporting(true);
      // Alohida turgan firma qatori Excel hisobotiga kirmaydi.
      await exportSalesPlanExcel({ from, to, items: filteredSalesPlanItems });
      toast.success("Excel hisoboti yuklab olindi");
    } catch {
      toast.error("Excel hisobotini yaratib bo‘lmadi");
    } finally {
      setIsExporting(false);
    }
  };

  const handleSavePlan = (item: SalesPlanRow) => {
    const draftKey = `${month}:${item.id}`;
    const inputValue = draftPlans[draftKey] ?? String(item.monthlyPlan);

    if (inputValue.trim() === "") {
      toast.error("Reja summasini kiriting");
      return;
    }

    const amount = Number(inputValue);

    if (!Number.isFinite(amount) || amount < 0) {
      toast.error("Reja summasini to'g'ri kiriting");
      return;
    }

    setSavingBranchIds((current) => new Set(current).add(item.id));

    savePlan.mutate(
      {
        retailStoreId: item.id,
        month,
        amount,
      },
      {
        onSuccess: () => {
          setDraftPlans((current) => {
            const next = { ...current };
            delete next[draftKey];
            return next;
          });
          toast.success(`${item.department} rejasi saqlandi`);
        },

        onError: () => {
          toast.error("Oylik rejani saqlab bo'lmadi");
        },
        onSettled: () => {
          setSavingBranchIds((current) => {
            const next = new Set(current);
            next.delete(item.id);
            return next;
          });
        },
      },
    );
  };

  const handleSalesTypeChange = (value: MoyskladSalesType) => {
    const params = new URLSearchParams(searchParams.toString());

    params.set("type", value);

    router.replace(`${pathname}?${params.toString()}`, {
      scroll: false,
    });
  };

  const handleAbcFilterChange = (value: BranchAbcFilter) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value === "all") params.delete("branchAbcClass");
    else params.set("branchAbcClass", value);

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  /** Raqamsiz qator — "Jami"ga kirmaydigan alohida firma. */
  const renderRow = (item: SalesPlanRow, position?: number) => {
    const remaining = Math.max(item.monthlyPlan - item.result, 0);
    const progress = getProgress(item.result, item.monthlyPlan);
    const draftKey = `${month}:${item.id}`;
    const isSaving = savingBranchIds.has(item.id);
    const label =
      position === undefined
        ? item.department
        : `${position}. ${item.department}`;

    return (
      <tr
        key={item.id}
        className="transition-colors hover:bg-[#fafbfc]"
      >
        <td className="px-2 py-4 font-semibold text-[#2a2e34]">
          {item.hasProductDetails ? (
            <Link
              href={getRowHref(item)}
              scroll={false}
              className="inline-flex items-center gap-1.5 hover:text-[#e8622a]"
            >
              {label}
              <ChevronRight className="size-4" />
            </Link>
          ) : (
            <span>
              {label}
            </span>
          )}
        </td>
        <td className="px-2 py-4">
          <span className="rounded-[6px] bg-[#f0f1f3] px-2 py-1 text-[11px] text-[#747b85]">
            {item.type}
          </span>
        </td>
        <td className="px-2 py-4">
          {item.abcClass ? (
            <AbcBadge code={item.abcClass} />
          ) : (
            <span className="text-[#9aa2ae]">—</span>
          )}
        </td>
        <td className="px-2 py-3">
          <div className="flex min-w-[190px] items-center justify-end gap-2">
            <input
              type="number"
              min={0}
              step={1000}
              value={
                draftPlans[draftKey] ?? String(item.monthlyPlan || "")
              }
              onChange={(event) => {
                setDraftPlans((current) => ({
                  ...current,
                  [draftKey]: event.target.value,
                }));
              }}
              placeholder="Reja kiriting"
              aria-label={`${item.department} oylik rejasi`}
              className="h-9 w-[140px] rounded-[8px] border border-[#d9dee7] bg-white px-3 text-right text-[13px] tabular-nums outline-none transition focus:border-[#e8622a] focus:ring-4 focus:ring-[#e8622a]/10"
            />

            <button
              type="button"
              onClick={() => handleSavePlan(item)}
              disabled={isSaving}
              aria-label={`${item.department} rejasini saqlash`}
              className="flex size-9 items-center justify-center rounded-[8px] bg-[#e8622a] text-white transition hover:bg-[#cf5422] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
            </button>
          </div>
        </td>
        <td className="px-2 py-4 text-right font-semibold tabular-nums text-[#282c31]">
          {formatNumber(item.result)}
        </td>
        <td className="px-2 py-4 text-right tabular-nums">
          {item.checkCount > 0 ? (
            <>
              <span className="font-semibold text-[#282c31]">
                {formatMoney(item.averageCheck)}
              </span>
              <span className="block text-[11px] text-[#8b94a2]">
                {formatNumber(item.checkCount)} ta chek
              </span>
            </>
          ) : (
            <span className="text-[#9aa2ae]">—</span>
          )}
        </td>
        <td className="px-2 py-4 text-right tabular-nums text-[#e44d3d]">
          {formatNumber(remaining)}
        </td>
        <td className="px-2 py-4">
          <div className="h-2 overflow-hidden rounded-full bg-[#f0f1f3]">
            <div
              className={`h-full rounded-full ${getProgressColor(progress)}`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
        </td>
        <td className="px-2 py-4 text-right">
          <span className={`inline-flex min-w-7 justify-center ${getProgressColor(progress)} px-1 py-0.5 text-[11px] font-medium text-white`}>
            {progress}%
          </span>
        </td>
      </tr>
    );
  };

  if (isLoading) {
    return (
      <div className="mt-4 flex min-h-40 items-center justify-center rounded-[18px] border border-[#dfe2e7] bg-white text-sm text-[#747d89]">
        <LoaderCircle className="mr-2 size-4 animate-spin" />
        {"Ma'lumotlar yuklanmoqda..."}
      </div>
    );
  }

  if (isError) {
    return <p className="p-5 text-red-600">{"Ma'lumotlarni olib bo‘lmadi"}</p>;
  }

  return (
    <section className="overflow-hidden rounded-[18px] border mt-4 border-[#dfe2e7] bg-white">
      <div className="flex flex-col gap-3 px-5 pb-3 pt-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-[15px] font-semibold text-[#20242a]">
            Reja va bajarilish
          </h2>
          <p className="mt-1 max-w-150 text-[12px] leading-5 text-[#747d89]">
            {isAllCompanies ? "Firmalar" : "Filiallar"} savdo natijasi bo‘yicha
            o‘zaro taqqoslanib, ABC toifaga ajratiladi.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportExcel}
            disabled={isExporting || filteredSalesPlanItems.length === 0}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-[9px] bg-[#167c4f] px-3 text-xs font-semibold text-white transition hover:bg-[#11643f] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isExporting ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            Excel yuklab olish
          </button>

          <div className="w-37.5">
            <AppSelect<MoyskladSalesType>
              value={salesType}
              onChange={handleSalesTypeChange}
              options={SALES_TYPE_OPTIONS}
              className="h-9! rounded-[9px] bg-white!"
            />
          </div>

          <div className="w-45">
            <AppSelect<BranchAbcFilter>
              value={abcFilter}
              onChange={handleAbcFilterChange}
              options={ABC_FILTER_OPTIONS}
              className="h-9! rounded-[9px] bg-white!"
            />
          </div>
        </div>

        <span className="inline-flex h-6 min-w-[160px] items-center rounded-[7px] bg-[#e4f2ed] px-3 text-[11px] font-medium text-[#3f7c69] sm:min-w-[320px]">
          {isFetching ? (
            <>
              <LoaderCircle className="mr-2 size-3 animate-spin" />
              {"Ma'lumot yangilanmoqda..."}
            </>
          ) : (
            "Ma'lumot yangilangan"
          )}
        </span>
      </div>

      <div className="overflow-x-auto px-5 pb-4">
        <table className="w-full min-w-[1080px] border-collapse text-[13px]">
          <thead className="text-left text-[11px] font-medium text-[#9aa2ae]">
            <tr className="border-b border-[#e5e7eb]">
              <th className="px-2 py-3">Bo‘lim</th>
              <th className="px-2 py-3">Turi</th>
              <th className="px-2 py-3">ABC holati</th>
              <th className="px-2 py-3 text-right">Oylik reja</th>
              <th className="px-2 py-3 text-right">Natija</th>
              <th className="px-2 py-3 text-right">O‘rtacha chek</th>
              <th className="px-2 py-3 text-right">Bajarilmagan</th>
              <th className="w-[140px] px-2 py-3">Bajarilish</th>
              <th className="px-2 py-3 text-right">%</th>
            </tr>
          </thead>

          {separateItems.length > 0 && (
            <tbody className="divide-y divide-[#eceef1] border-b-2 border-[#dfe2e7] bg-[#fff8f4]">
              {separateItems.map((item) => renderRow(item))}
            </tbody>
          )}

          <tbody className="divide-y divide-[#eceef1]">
            {filteredSalesPlanItems.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="px-2 py-10 text-center text-[#747d89]"
                >
                  Tanlangan davr va ABC toifa bo‘yicha {unitLabel} topilmadi.
                </td>
              </tr>
            )}

            {filteredSalesPlanItems.map((item, index) =>
              renderRow(item, index + 1),
            )}
          </tbody>

          <tfoot className="border-t border-[#e2e4e8] bg-[#fafafa] font-semibold text-[#272b31]">
            <tr>
              <td className="px-2 py-4">Jami</td>

              <td className="px-2 py-4">
                {filteredSalesPlanItems.length} ta {unitLabel}
              </td>

              <td className="px-2 py-4">
                {abcFilter === "all" ? "A / B / C" : `${abcFilter} toifa`}
              </td>

              <td className="px-2 py-4 text-right tabular-nums">
                {formatNumber(totals.monthlyPlan)}
              </td>

              <td className="px-2 py-4 text-right tabular-nums">
                {formatNumber(totals.result)}
              </td>

              <td className="px-2 py-4 text-right tabular-nums">
                {totals.checkCount > 0 ? (
                  <>
                    {formatMoney(totalAverageCheck)}
                    <span className="block text-[11px] font-normal text-[#8b94a2]">
                      {formatNumber(totals.checkCount)} ta chek
                    </span>
                  </>
                ) : (
                  "—"
                )}
              </td>

              <td className="px-2 py-4 text-right tabular-nums">
                {formatNumber(totalRemaining)}
              </td>

              <td className="px-2 py-4">
                <div className="h-2 overflow-hidden rounded-full bg-[#eceef0]">
                  <div
                    className={`h-full rounded-full ${getProgressColor(totalProgress)}`}
                    style={{ width: `${Math.min(totalProgress, 100)}%` }}
                  />
                </div>
              </td>

              <td className="px-2 py-4 text-right">{totalProgress}%</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
