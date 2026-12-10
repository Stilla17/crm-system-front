"use client";

import { homeMetrics } from "src/data/home-metrics";
import { MetricCard } from "./MetricCard";
import { getDefaultDates } from "src/lib/employee-profile-formatters";
import { useSearchParams } from "next/navigation";
import { useSalesSummary } from "src/hooks/moysklad/useSalesSummary";
import { useMoyskladBranches } from "src/hooks/moysklad/useMoyskladBranches";
import { getVisibleBranches } from "src/lib/moysklad";

export function HomeMetrics() {
  const searchParams = useSearchParams();
  const defaultDates = getDefaultDates();
  const from = searchParams.get("from") ?? defaultDates.from;
  const to = searchParams.get("to") ?? defaultDates.to;
  const companyId = searchParams.get("companyId") ?? undefined;
  const {
    data: branches = [],
    isLoading,
    isError,
  } = useMoyskladBranches(from, to, "all", companyId);

  // Jadvaldagi "Jami" bilan bir xil: "Hammasi"da faqat firmalar qo'shiladi.
  const visibleBranches = getVisibleBranches(branches, companyId);
  const totalSales = visibleBranches.reduce(
    (total, branch) => total + Number(branch.result ?? 0),
    0,
  );
  // Jadvaldagi "Jami" bilan bir xil: o'rtacha chek = qatorlar o'rtacha
  // cheklari yig'indisi ("Hammasi"da firmalar, firma tanlansa uning qatorlari).
  const totalCheckCount = visibleBranches.reduce(
    (total, branch) => total + Number(branch.checkCount ?? 0),
    0,
  );
  const totalAverageCheck = visibleBranches.reduce(
    (total, branch) => total + Number(branch.averageCheck ?? 0),
    0,
  );

  const salesValue = isLoading
    ? "Yuklanmoqda..."
    : isError
      ? "—"
      : new Intl.NumberFormat("uz-UZ", {
          maximumFractionDigits: 2,
        }).format(totalSales);

  const hasAverageCheck = !isLoading && !isError && totalCheckCount > 0;
  const averageCheckValue = isLoading
    ? "Yuklanmoqda..."
    : hasAverageCheck
      ? new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: 0 }).format(
          totalAverageCheck,
        )
      : "—";

  const metrics = homeMetrics.map((metric) => {
    if (metric.id === "sales") {
      return {
        ...metric,
        value: salesValue,
        unit: "so‘m",
        description: `${from} — ${to}`,
      };
    }

    if (metric.id === "average-check") {
      return {
        ...metric,
        value: averageCheckValue,
        unit: hasAverageCheck ? "so‘m" : undefined,
        description: hasAverageCheck
          ? `${new Intl.NumberFormat("uz-UZ").format(totalCheckCount)} ta chek`
          : "ma’lumot yo‘q",
      };
    }

    return metric;
  });

  return (
    <section aria-label="Asosiy ko‘rsatkichlar">
      <div className="grid grid-cols-1 items-start gap-3.5 sm:grid-cols-2 lg:grid-cols-4 2xl:grid-cols-7">
        {metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>
    </section>
  );
}
