"use client";

import { ArrowLeft, ChevronRight, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import AppPagination from "src/components/others/AppPagination";
import {
  useCounterparty,
  useCounterpartyDocuments,
} from "src/hooks/counterparties/useCounterparties";
import {
  documentHref,
  documentTypeLabels,
  formatMoyskladDateTime,
} from "src/lib/counterparty-documents";
import { getCreditRisk } from "src/lib/credit-risk";
import { getErrorMessage } from "src/lib/error";
import { formatDate, formatMoney, formatNumber } from "src/lib/formatters";
import type {
  CounterpartyDocument,
  CounterpartyDocumentType,
} from "src/types/counterparty-document.type";
import { CreditRiskPanel } from "./CreditRiskBadge";
import { DocumentTypeBadge, PaymentState } from "./document-badges";

const PAGE_LIMIT = 20;

const typeFilters: { id: CounterpartyDocumentType | "all"; label: string }[] = [
  { id: "all", label: "Hammasi" },
  { id: "demand", label: "Otgruzkalar" },
  { id: "paymentin", label: "Bank to‘lovlari" },
  { id: "cashin", label: "Kassa to‘lovlari" },
  { id: "salesreturn", label: "Qaytarishlar" },
];

const columns = [
  "№",
  "Hujjat turi",
  "Raqam",
  "Vaqt",
  "Tashkilot",
  "Summa",
  "Valyuta",
  "To‘lov",
  "Status",
];

export function CounterpartyDocumentsView({
  customerId,
}: {
  customerId: string;
}) {
  const router = useRouter();
  const [type, setType] = useState<CounterpartyDocumentType | "all">("all");
  const [page, setPage] = useState(1);

  const customerQuery = useCounterparty(customerId);
  const { data, isPending, isError, error, isFetching } =
    useCounterpartyDocuments(customerId, {
      type: type === "all" ? undefined : type,
      page,
      limit: PAGE_LIMIT,
    });
  const customer = customerQuery.data;
  const documents = data?.items ?? [];
  const creditRisk = customer ? getCreditRisk(customer) : null;
  // To'lanmagan = MoySklad balansidagi qarz; to'langan = sotuvlar summasidan
  // qarz ayirmasi (qaytarishlar sotuv summasiga kirmagani uchun taxminiy).
  const unpaidSum = customer ? Math.max(-customer.balance, 0) : 0;
  const paidSum = customer ? Math.max(customer.salesSum - unpaidSum, 0) : 0;

  const openDocument = (document: CounterpartyDocument) =>
    router.push(documentHref(customerId, document.type, document.id));

  return (
    <div className="space-y-4">
      <div>
        <Link
          href="/sales?tab=wholesale"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#607086] hover:text-[#e8622a]"
        >
          <ArrowLeft className="size-4" />
          Optom mijozlarga qaytish
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-[#20242a]">
          {customer?.name ?? (customerQuery.isPending ? "…" : "Mijoz")}
        </h1>
        {customer?.legalTitle && (
          <p className="mt-1 text-sm text-[#747d89]">{customer.legalTitle}</p>
        )}
        {customerQuery.isError && (
          <p className="mt-1 text-sm text-red-600">
            {getErrorMessage(customerQuery.error)}
          </p>
        )}
      </div>

      {customer && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Sotuvlar soni"
            value={formatNumber(customer.salesCount)}
            hint={
              customer.salesCount > 0
                ? `O‘rtacha chek: ${formatMoney(customer.averageReceipt)} so‘m`
                : undefined
            }
          />
          <StatCard
            label="Umumiy summa"
            value={`${formatMoney(customer.salesSum)} so‘m`}
            hint={`Yaratilgan: ${formatDate(customer.created?.replace(" ", "T"))}`}
          />
          <StatCard
            label="To‘langan"
            value={`${formatMoney(paidSum)} so‘m`}
            hint={
              customer.balance > 0
                ? `Avans: ${formatMoney(customer.balance)} so‘m`
                : customer.salesSum > 0
                  ? `Sotuvning ${Math.round((paidSum / customer.salesSum) * 100)}%`
                  : undefined
            }
            tone="text-emerald-600"
          />
          <StatCard
            label="To‘lanmagan"
            value={`${formatMoney(unpaidSum)} so‘m`}
            hint={unpaidSum > 0 ? "Mijoz qarzdor" : "Qarz yo‘q"}
            tone={unpaidSum > 0 ? "text-red-600" : undefined}
          />
        </div>
      )}

      {creditRisk && <CreditRiskPanel risk={creditRisk} />}

      <section className="overflow-hidden rounded-[18px] border border-[#dfe2e7] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#e5e7eb] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#20242a]">Hujjatlar</h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#8b94a2]">
              {data ? `Jami ${formatNumber(data.total)} ta hujjat` : "—"}
              {isFetching && !isPending && (
                <LoaderCircle className="size-3 animate-spin" />
              )}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Hujjat turi"
            className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-[#dfe2e7] p-1"
          >
            {typeFilters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                role="tab"
                aria-selected={type === filter.id}
                onClick={() => {
                  setType(filter.id);
                  setPage(1);
                }}
                className={`min-h-8 whitespace-nowrap rounded-lg px-3 text-xs font-medium transition ${
                  type === filter.id
                    ? "bg-[#42282e] text-white"
                    : "text-[#687385] hover:bg-[#f5f6f8] hover:text-[#20242a]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse text-sm">
            <thead className="bg-[#fafafa] text-left text-[11px] text-[#8b94a2]">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className={`px-4 py-3 font-medium ${column === "Summa" ? "text-right" : ""}`}
                  >
                    {column}
                  </th>
                ))}
                <th scope="col" className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceef1]">
              {isPending ? (
                <MessageRow>
                  <LoaderCircle className="mx-auto size-5 animate-spin text-[#9aa2ae]" />
                </MessageRow>
              ) : isError ? (
                <MessageRow tone="error">{getErrorMessage(error)}</MessageRow>
              ) : documents.length === 0 ? (
                <MessageRow>Bu mijozda hujjatlar yo‘q.</MessageRow>
              ) : (
                documents.map((document, index) => (
                  <tr
                    key={`${document.type}-${document.id}`}
                    onClick={() => openDocument(document)}
                    className="cursor-pointer transition-colors hover:bg-[#fafbfc]"
                  >
                    <td className="w-12 px-4 py-3 tabular-nums text-[#8b94a2]">
                      {((data?.page ?? page) - 1) * PAGE_LIMIT + index + 1}
                    </td>
                    <td className="px-4 py-3">
                      <DocumentTypeBadge type={document.type} />
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={documentHref(
                          customerId,
                          document.type,
                          document.id,
                        )}
                        onClick={(event) => event.stopPropagation()}
                        aria-label={`${documentTypeLabels[document.type]} №${document.number}`}
                        className="font-medium text-[#1f6fb2] underline-offset-2 hover:underline"
                      >
                        {document.number}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[#4f5967]">
                      {formatMoyskladDateTime(document.moment)}
                    </td>
                    <td className="px-4 py-3 text-[#4f5967]">
                      {document.organization ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-[#2a2e34]">
                      {formatMoney(document.sum)}
                    </td>
                    <td className="px-4 py-3 text-[#4f5967]">
                      {document.currency ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <PaymentState document={document} />
                    </td>
                    <td className="px-4 py-3">
                      {document.status ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#4f5967]">
                          <span
                            aria-hidden="true"
                            className="size-2 rounded-full"
                            style={{
                              backgroundColor:
                                document.status.color ?? "#9aa2ae",
                            }}
                          />
                          {document.status.name}
                        </span>
                      ) : !document.applicable ? (
                        <span className="text-xs text-[#9aa2ae]">
                          O‘tkazilmagan
                        </span>
                      ) : (
                        <span className="text-[#9aa2ae]">—</span>
                      )}
                    </td>
                    <td className="px-2 py-3 text-[#b0b6c0]">
                      <ChevronRight className="size-4" />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {data && data.totalPages > 1 && (
          <div className="flex justify-end border-t border-[#e5e7eb] px-4 py-3">
            <AppPagination
              page={page}
              totalPages={data.totalPages}
              disabled={isFetching}
              onPageChange={setPage}
            />
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  tone = "text-[#20242a]",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: string;
}) {
  return (
    <div className="rounded-[14px] border border-[#dfe2e7] bg-white p-4">
      <p className="text-xs text-[#8b94a2]">{label}</p>
      <p className={`mt-1.5 text-lg font-semibold tabular-nums ${tone}`}>
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-[#8b94a2]">{hint}</p>}
    </div>
  );
}

function MessageRow({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "error";
}) {
  return (
    <tr>
      <td
        colSpan={columns.length + 1}
        className={`px-4 py-12 text-center text-sm ${
          tone === "error" ? "text-red-600" : "text-[#747d89]"
        }`}
      >
        {children}
      </td>
    </tr>
  );
}
