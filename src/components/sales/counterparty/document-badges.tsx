import { documentTypeLabels } from "src/lib/counterparty-documents";
import { formatMoney } from "src/lib/formatters";
import type {
  CounterpartyDocument,
  CounterpartyDocumentType,
} from "src/types/counterparty-document.type";

const typeTones: Record<CounterpartyDocumentType, string> = {
  demand: "bg-[#eef4fb] text-[#1f6fb2]",
  salesreturn: "bg-[#fdf1e9] text-[#c2551f]",
  paymentin: "bg-[#ecf8f1] text-[#16804a]",
  cashin: "bg-[#ecf8f1] text-[#16804a]",
};

export function DocumentTypeBadge({
  type,
}: {
  type: CounterpartyDocumentType;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium ${typeTones[type]}`}
    >
      {documentTypeLabels[type]}
    </span>
  );
}

/** Otgruzka uchun to'lov holati; boshqa hujjatlarda "—". */
export function PaymentState({
  document,
}: {
  document: Pick<CounterpartyDocument, "type" | "sum" | "payedSum">;
}) {
  if (document.type !== "demand") {
    return <span className="text-[#9aa2ae]">—</span>;
  }

  const payed = document.payedSum ?? 0;

  if (payed >= document.sum) {
    return (
      <span className="whitespace-nowrap text-xs font-medium text-emerald-600">
        To‘langan
      </span>
    );
  }

  if (payed > 0) {
    return (
      <span
        className="whitespace-nowrap text-xs font-medium text-amber-600"
        title={`To‘langan: ${formatMoney(payed)} so‘m`}
      >
        Qisman · qoldi {formatMoney(document.sum - payed)}
      </span>
    );
  }

  return (
    <span className="whitespace-nowrap text-xs font-medium text-red-600">
      To‘lanmagan
    </span>
  );
}
