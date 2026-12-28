import { ShieldAlert, ShieldCheck, ShieldX } from "lucide-react";
import type { CreditRisk, CreditRiskLevel } from "src/lib/credit-risk";

const styles: Record<
  CreditRiskLevel,
  { icon: typeof ShieldCheck; pill: string; panel: string }
> = {
  good: {
    icon: ShieldCheck,
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    panel: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  caution: {
    icon: ShieldAlert,
    pill: "bg-amber-50 text-amber-700 ring-amber-200",
    panel: "border-amber-200 bg-amber-50 text-amber-800",
  },
  stop: {
    icon: ShieldX,
    pill: "bg-red-50 text-red-700 ring-red-200",
    panel: "border-red-200 bg-red-50 text-red-800",
  },
};

/** Jadval uchun ixcham belgi: sabablari tooltip'da. */
export function CreditRiskBadge({ risk }: { risk: CreditRisk }) {
  const { icon: Icon, pill } = styles[risk.level];

  return (
    <span
      title={risk.reasons.join("\n")}
      className={`inline-flex cursor-help items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${pill}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      {risk.label}
    </span>
  );
}

/** Mijoz sahifasi uchun: tavsiya va barcha sabablar ochiq ko'rinadi. */
export function CreditRiskPanel({ risk }: { risk: CreditRisk }) {
  const { icon: Icon, panel } = styles[risk.level];

  return (
    <div
      role={risk.level === "stop" ? "alert" : "status"}
      className={`flex gap-3 rounded-[14px] border p-4 ${panel}`}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="text-sm font-semibold">
          Nasiyaga mahsulot: {risk.label}
        </p>
        <ul className="mt-1 space-y-0.5 text-xs opacity-90">
          {risk.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
