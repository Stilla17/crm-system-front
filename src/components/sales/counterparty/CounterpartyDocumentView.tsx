"use client";

import { ArrowLeft, ChevronRight, LoaderCircle, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  useCounterparty,
  useCounterpartyDocument,
} from "src/hooks/counterparties/useCounterparties";
import {
  documentHref,
  documentTypeLabels,
  formatMoyskladDateTime,
  isPaymentDocument,
} from "src/lib/counterparty-documents";
import { getErrorMessage } from "src/lib/error";
import { formatMoney, formatNumber } from "src/lib/formatters";
import type {
  CounterpartyDocumentLink,
  CounterpartyDocumentType,
} from "src/types/counterparty-document.type";
import { DocumentTypeBadge, PaymentState } from "./document-badges";

export function CounterpartyDocumentView({
  customerId,
  type,
  documentId,
}: {
  customerId: string;
  type: CounterpartyDocumentType;
  documentId: string;
}) {
  const [search, setSearch] = useState("");
  const customerQuery = useCounterparty(customerId);
  const {
    data: document,
    isPending,
    isError,
    error,
  } = useCounterpartyDocument(customerId, type, documentId);

  const positions = useMemo(() => {
    const query = search.trim().toLowerCase();
    const rows = document?.positions ?? [];
    if (!query) return rows;
    return rows.filter((position) =>
      [position.name, position.code, position.article].some((value) =>
        value?.toLowerCase().includes(query),
      ),
    );
  }, [document, search]);

  const isPayment = isPaymentDocument(type);
  const backLink = (
    <Link
      href={`/sales/customers/${customerId}`}
      className="inline-flex items-center gap-2 text-sm font-medium text-[#607086] hover:text-[#e8622a]"
    >
      <ArrowLeft className="size-4" />
      {customerQuery.data?.name ?? "Mijoz"} hujjatlariga qaytish
    </Link>
  );

  if (isPending) {
    return (
      <div className="space-y-4">
        {backLink}
        <div className="flex min-h-72 items-center justify-center rounded-[18px] border border-[#dfe2e7] bg-white text-sm text-[#747d89]">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Hujjat yuklanmoqda...
        </div>
      </div>
    );
  }

  if (isError || !document) {
    return (
      <div className="space-y-4">
        {backLink}
        <div className="rounded-[18px] border border-red-200 bg-white p-6 text-sm text-red-600">
          {getErrorMessage(error)}
        </div>
      </div>
    );
  }

  const totalQuantity = positions.reduce((sum, row) => sum + row.quantity, 0);
  const totalSum = positions.reduce((sum, row) => sum + row.sum, 0);

  return (
    <div className="space-y-4">
      <div>
        {backLink}
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold text-[#20242a]">
            {documentTypeLabels[type]} №{document.number}
          </h1>
          <DocumentTypeBadge type={type} />
          {!document.applicable && (
            <span className="rounded-md bg-[#f1f2f4] px-2 py-1 text-xs text-[#687385]">
              O‘tkazilmagan
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-[#747d89]">
          {formatMoyskladDateTime(document.moment)}
          {document.organization && ` · ${document.organization}`}
          {document.store && ` · ${document.store}`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <InfoCard
          label="Summa"
          value={`${formatMoney(document.sum)} ${document.currency ?? "so‘m"}`}
        />
        {type === "demand" ? (
          <InfoCard label="To‘lov holati">
            <PaymentState document={document} />
            <p className="mt-1 text-xs text-[#8b94a2]">
              To‘langan: {formatMoney(document.payedSum ?? 0)}
            </p>
          </InfoCard>
        ) : isPayment ? (
          <InfoCard
            label="Yopilgan otgruzkalar"
            value={formatNumber(document.linked.length)}
          />
        ) : null}
        {!isPayment && (
          <InfoCard
            label="Tovar turlari"
            value={formatNumber(document.positions.length)}
          />
        )}
        {document.vatSum ? (
          <InfoCard label="QQS" value={formatMoney(document.vatSum)} />
        ) : null}
        {document.status && (
          <InfoCard label="Status" value={document.status.name} />
        )}
      </div>

      {(document.paymentPurpose || document.description) && (
        <div className="rounded-[14px] border border-[#dfe2e7] bg-white p-4 text-sm text-[#4f5967]">
          {document.paymentPurpose && (
            <p>
              <span className="text-[#8b94a2]">To‘lov maqsadi: </span>
              {document.paymentPurpose}
            </p>
          )}
          {document.description && (
            <p className={document.paymentPurpose ? "mt-2" : ""}>
              <span className="text-[#8b94a2]">Izoh: </span>
              {document.description}
            </p>
          )}
        </div>
      )}

      <LinkedDocuments
        customerId={customerId}
        isPayment={isPayment}
        links={document.linked}
      />

      {!isPayment && (
        <section className="overflow-hidden rounded-[18px] border border-[#dfe2e7] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#e5e7eb] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#20242a]">
                {type === "salesreturn"
                  ? "Qaytarilgan tovarlar"
                  : "Otgruzka qilingan tovarlar"}
              </h2>
              <p className="mt-1 text-xs text-[#8b94a2]">
                {formatNumber(positions.length)} ta pozitsiya
              </p>
            </div>
            <label className="relative block sm:w-72">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#9aa2ae]"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tovar nomi yoki kodi"
                aria-label="Tovar qidirish"
                className="h-10 w-full rounded-[10px] border border-[#d9dee7] pl-9 pr-3 text-sm outline-none focus:border-[#e8622a] focus:ring-4 focus:ring-[#e8622a]/10"
              />
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-sm">
              <thead className="bg-[#fafafa] text-left text-[11px] text-[#8b94a2]">
                <tr>
                  <th scope="col" className="w-12 px-4 py-3 font-medium">
                    №
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Tovar
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Soni
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Narxi
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Chegirma
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">
                    Summa
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eceef1]">
                {positions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-sm text-[#747d89]"
                    >
                      {search
                        ? "Qidiruv bo‘yicha tovar topilmadi."
                        : "Tovarlar yo‘q."}
                    </td>
                  </tr>
                ) : (
                  positions.map((position, index) => (
                    <tr key={position.id} className="hover:bg-[#fafbfc]">
                      <td className="px-4 py-3 tabular-nums text-[#8b94a2]">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#2a2e34]">
                          {position.name}
                        </p>
                        {(position.code || position.article) && (
                          <p className="mt-0.5 text-xs text-[#8b94a2]">
                            {[position.article, position.code]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#4f5967]">
                        {formatNumber(position.quantity)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-[#4f5967]">
                        {formatMoney(position.price)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-[#4f5967]">
                        {position.discount
                          ? `${formatNumber(position.discount)}%`
                          : "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-[#2a2e34]">
                        {formatMoney(position.sum)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              {positions.length > 0 && (
                <tfoot className="border-t border-[#dfe2e7] bg-[#fafafa] text-sm font-semibold text-[#20242a]">
                  <tr>
                    <td colSpan={2} className="px-4 py-3">
                      Jami
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatNumber(totalQuantity)}
                    </td>
                    <td colSpan={2} />
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">
                      {formatMoney(totalSum)}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

function LinkedDocuments({
  customerId,
  isPayment,
  links,
}: {
  customerId: string;
  isPayment: boolean;
  links: CounterpartyDocumentLink[];
}) {
  return (
    <section className="overflow-hidden rounded-[18px] border border-[#dfe2e7] bg-white">
      <div className="border-b border-[#e5e7eb] p-4">
        <h2 className="text-sm font-semibold text-[#20242a]">
          {isPayment ? "Bu to‘lov yopgan otgruzkalar" : "Bog‘langan to‘lovlar"}
        </h2>
      </div>
      {links.length === 0 ? (
        <p className="px-4 py-6 text-sm text-[#747d89]">
          {isPayment
            ? "To‘lov hech qaysi otgruzkaga bog‘lanmagan."
            : "Bu hujjat bo‘yicha to‘lov yo‘q."}
        </p>
      ) : (
        <ul className="divide-y divide-[#eceef1]">
          {links.map((link) => (
            <li key={`${link.type}-${link.id}`}>
              <Link
                href={documentHref(customerId, link.type, link.id)}
                className="flex items-center gap-4 px-4 py-3 text-sm transition-colors hover:bg-[#fafbfc]"
              >
                <DocumentTypeBadge type={link.type} />
                <span className="font-medium text-[#1f6fb2]">
                  №{link.number}
                </span>
                <span className="tabular-nums text-[#747d89]">
                  {formatMoyskladDateTime(link.moment)}
                </span>
                <span className="ml-auto text-right tabular-nums">
                  <span className="font-medium text-[#2a2e34]">
                    {formatMoney(link.sum)}
                  </span>
                  {link.linkedSum !== undefined &&
                    link.linkedSum !== link.sum && (
                      <span className="block text-xs text-[#8b94a2]">
                        shu to‘lovdan: {formatMoney(link.linkedSum)}
                      </span>
                    )}
                </span>
                <ChevronRight className="size-4 text-[#b0b6c0]" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function InfoCard({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-[14px] border border-[#dfe2e7] bg-white p-4">
      <p className="text-xs text-[#8b94a2]">{label}</p>
      <div className="mt-1.5">
        {value !== undefined ? (
          <p className="text-lg font-semibold tabular-nums text-[#20242a]">
            {value}
          </p>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
