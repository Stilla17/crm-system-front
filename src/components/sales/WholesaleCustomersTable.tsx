"use client";

import {
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import CustomModal from "src/components/header/CustomModal";
import AppPagination from "src/components/others/AppPagination";
import {
  companyTypeLabels,
  CounterpartyFormModal,
} from "src/components/sales/CounterpartyFormModal";
import { AppSelect } from "src/components/others/AppSelect";
import type { SelectOption } from "src/components/others/AppSelect";
import {
  useCounterparties,
  useCounterpartyGroups,
  useDeleteCounterparty,
  useSyncCounterparties,
} from "src/hooks/counterparties/useCounterparties";
import { CreditRiskBadge } from "src/components/sales/counterparty/CreditRiskBadge";
import { getCreditRisk } from "src/lib/credit-risk";
import { getErrorMessage } from "src/lib/error";
import { formatDate, formatMoney, formatNumber } from "src/lib/formatters";
import type {
  Counterparty,
  SalesFrequency,
} from "src/types/counterparty.type";

const PAGE_LIMIT = 20;
const SEARCH_DEBOUNCE_MS = 350;
const ALL_GROUPS = "all";
const ALL_FREQUENCIES = "all";

const salesFrequencyOptions: SelectOption[] = [
  { value: ALL_FREQUENCIES, label: "Barcha mijozlar" },
  { value: "1", label: "1 marta ishlangan" },
  { value: "2", label: "2 marta ishlangan" },
  { value: "3+", label: "3 va undan ko‘p marta" },
];

type FormState = { open: boolean; customer?: Counterparty };

/** Manfiy balans — qarz (qizil), musbat — avans (yashil). */
const balanceTone = (balance: number) =>
  balance < 0
    ? "text-red-600"
    : balance > 0
      ? "text-emerald-600"
      : "text-[#4f5967]";

export function WholesaleCustomersTable() {
  const router = useRouter();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [groupId, setGroupId] = useState(ALL_GROUPS);
  const [salesFrequency, setSalesFrequency] = useState(ALL_FREQUENCIES);
  const [form, setForm] = useState<FormState>({ open: false });
  const [deleting, setDeleting] = useState<Counterparty | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isPending, isError, error, isFetching } = useCounterparties({
    search,
    groupId: groupId === ALL_GROUPS ? undefined : groupId,
    salesFrequency:
      salesFrequency === ALL_FREQUENCIES
        ? undefined
        : (salesFrequency as SalesFrequency),
    page,
    limit: PAGE_LIMIT,
  });
  const groupsQuery = useCounterpartyGroups();
  const groupOptions: SelectOption[] = [
    { value: ALL_GROUPS, label: "Barcha otdellar" },
    ...(groupsQuery.data ?? []).map((group) => ({
      value: group.id,
      label: group.name,
    })),
  ];
  const syncMutation = useSyncCounterparties();
  const deleteMutation = useDeleteCounterparty();
  const customers = data?.items ?? [];

  const handleSync = () => {
    syncMutation.mutate(undefined, {
      onSuccess: (result) =>
        toast.success(
          `MoySklad’dan ${formatNumber(result.totalSynced)} ta optom mijoz yangilandi`,
          result.skippedEmptyCount > 0
            ? {
                description: `${formatNumber(result.skippedEmptyCount)} ta mijoz olinmadi: o‘rtacha chek, qarz va sotuvi 0.`,
              }
            : undefined,
        ),
      onError: (syncError) => toast.error(getErrorMessage(syncError)),
    });
  };

  const handleDelete = () => {
    if (!deleting) return;

    deleteMutation.mutate(deleting.id, {
      onSuccess: () => {
        toast.success(`“${deleting.name}” arxivlandi`);
        setDeleting(null);
        // Sahifadagi oxirgi yozuv o‘chsa, oldingi sahifaga o‘tiladi.
        if (customers.length === 1 && page > 1) setPage(page - 1);
      },
      onError: (deleteError) => toast.error(getErrorMessage(deleteError)),
    });
  };

  return (
    <section className="mt-4">
      <section className="overflow-hidden rounded-[18px] border border-[#dfe2e7] bg-white">
        <div className="flex flex-col gap-3 border-b border-[#e5e7eb] p-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#20242a]">
              Optom mijozlar
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#8b94a2]">
              {data ? `Jami ${formatNumber(data.total)} ta mijoz` : "—"}
              {isFetching && !isPending && (
                <LoaderCircle className="size-3 animate-spin" />
              )}
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
            <div className="sm:w-52">
              <AppSelect
                value={salesFrequency}
                onChange={(value) => {
                  setSalesFrequency(value);
                  setPage(1);
                }}
                options={salesFrequencyOptions}
                placeholder="Necha marta ishlangan"
                className="h-10! rounded-[10px]! border-[#d9dee7]! bg-white! px-3! text-[#2a2e34]!"
              />
            </div>
            <div className="sm:w-48">
              <AppSelect
                value={groupId}
                onChange={(value) => {
                  setGroupId(value);
                  setPage(1);
                }}
                options={groupOptions}
                disabled={groupsQuery.isError}
                placeholder="Otdel"
                className="h-10! rounded-[10px]! border-[#d9dee7]! bg-white! px-3! text-[#2a2e34]!"
              />
            </div>
            <label className="relative block sm:w-64">
              <Search
                aria-hidden="true"
                className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#9aa2ae]"
              />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Nomi, telefon yoki INN"
                aria-label="Mijoz qidirish"
                className="h-10 w-full rounded-[10px] border border-[#d9dee7] pl-9 pr-3 text-sm outline-none focus:border-[#e8622a] focus:ring-4 focus:ring-[#e8622a]/10"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSync}
                disabled={syncMutation.isPending}
                aria-label="MoySklad’dan yangilash"
                title="MoySklad’dan yangilash"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-[#d9dee7] bg-white text-[#4f5967] transition hover:bg-[#f5f6f8] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <RefreshCw
                  className={`size-4 ${syncMutation.isPending ? "animate-spin" : ""}`}
                />
              </button>
              <button
                type="button"
                onClick={() => setForm({ open: true })}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] bg-[#e8622a] px-3.5 text-sm font-semibold text-white transition hover:bg-[#cf5422] sm:flex-none"
              >
                <Plus className="size-4" />
                Yangi mijoz
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1440px] border-collapse text-sm">
            <thead className="bg-[#fafafa] text-left text-[11px] text-[#8b94a2]">
              <tr>
                <th scope="col" className="w-12 px-4 py-3 font-medium">
                  №
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Mijoz
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Turi
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Otdel
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Aloqa
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  INN
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Manzil
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  O‘rtacha chek
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Qarz
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Sotuvlar soni
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Yaratilgan
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Amallar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceef1]">
              {isPending ? (
                <MessageRow>
                  <LoaderCircle className="mx-auto size-5 animate-spin text-[#9aa2ae]" />
                </MessageRow>
              ) : isError ? (
                <MessageRow tone="error">{getErrorMessage(error)}</MessageRow>
              ) : customers.length === 0 ? (
                <MessageRow>
                  {search
                    ? "Qidiruv bo‘yicha mijoz topilmadi."
                    : "Hozircha optom mijozlar yo‘q. “Yangi mijoz” orqali qo‘shing yoki MoySklad’dan yangilang."}
                </MessageRow>
              ) : (
                customers.map((customer, index) => (
                  <tr
                    key={customer.id}
                    onClick={() =>
                      router.push(`/sales/customers/${customer.id}`)
                    }
                    className="cursor-pointer transition-colors hover:bg-[#fafbfc]"
                  >
                    <td className="px-4 py-3 tabular-nums text-[#8b94a2]">
                      {((data?.page ?? page) - 1) * PAGE_LIMIT + index + 1}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/sales/customers/${customer.id}`}
                        onClick={(event) => event.stopPropagation()}
                        className="font-semibold text-[#2a2e34] hover:text-[#e8622a]"
                      >
                        {customer.name}
                      </Link>
                      {customer.legalTitle && (
                        <p className="mt-1 text-xs text-[#8b94a2]">
                          {customer.legalTitle}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[#4f5967]">
                      {customer.companyType
                        ? companyTypeLabels[customer.companyType]
                        : "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-[#4f5967]">
                      {customer.groupName || "—"}
                    </td>
                    <td className="px-4 py-3 text-[#4f5967]">
                      <p>{customer.phone || "—"}</p>
                      {customer.email && (
                        <p className="mt-1 text-xs text-[#8b94a2]">
                          {customer.email}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-[#4f5967]">
                      {customer.inn || "—"}
                    </td>
                    <td className="max-w-[260px] px-4 py-3 text-[#4f5967]">
                      <p className="truncate" title={customer.actualAddress}>
                        {customer.actualAddress || "—"}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-[#4f5967]">
                      {customer.salesCount > 0
                        ? formatMoney(customer.averageReceipt)
                        : "—"}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <p
                        className={`font-medium tabular-nums ${balanceTone(customer.balance)}`}
                        title={
                          customer.balance < 0
                            ? "Mijoz qarzdor"
                            : customer.balance > 0
                              ? "Mijoz avansi"
                              : undefined
                        }
                      >
                        {formatMoney(customer.balance)}
                      </p>
                      <CustomerCreditRisk customer={customer} />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#4f5967]">
                      {formatNumber(customer.salesCount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[#4f5967]">
                      {formatDate(customer.created?.replace(" ", "T"))}
                    </td>
                    <td className="px-4 py-3">
                      {/* Tugmalar bosilganda qator (mijoz sahifasi) ochilmasin. */}
                      <div
                        className="flex justify-end gap-1.5"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setForm({ open: true, customer })}
                          aria-label={`${customer.name} — tahrirlash`}
                          title="Tahrirlash"
                          className="flex size-8 items-center justify-center rounded-lg text-[#687385] transition hover:bg-[#f1f2f4] hover:text-[#20242a]"
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(customer)}
                          aria-label={`${customer.name} — o‘chirish`}
                          title="O‘chirish"
                          className="flex size-8 items-center justify-center rounded-lg text-[#687385] transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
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

      <CounterpartyFormModal
        open={form.open}
        customer={form.customer}
        onOpenChange={(open) => setForm((current) => ({ ...current, open }))}
      />

      <CustomModal
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open && !deleteMutation.isPending) setDeleting(null);
        }}
        title="Mijozni o‘chirish"
        description={`“${deleting?.name ?? ""}” MoySklad’da arxivlanadi va ro‘yxatdan olib tashlanadi. Uning hujjatlari (otgruzka, to‘lovlar) saqlanib qoladi.`}
      >
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleting(null)}
            disabled={deleteMutation.isPending}
            className="h-10 rounded-[10px] border border-[#d9dee7] px-4 text-sm font-medium text-[#4f5967] transition hover:bg-[#f5f6f8] disabled:opacity-50"
          >
            Bekor qilish
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
            className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {deleteMutation.isPending && (
              <LoaderCircle className="size-4 animate-spin" />
            )}
            O‘chirish
          </button>
        </div>
      </CustomModal>
    </section>
  );
}

function CustomerCreditRisk({ customer }: { customer: Counterparty }) {
  const risk = getCreditRisk(customer);
  if (!risk) return null;

  return (
    <div className="mt-1">
      <CreditRiskBadge risk={risk} />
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
        colSpan={12}
        className={`px-4 py-12 text-center text-sm ${
          tone === "error" ? "text-red-600" : "text-[#747d89]"
        }`}
      >
        {children}
      </td>
    </tr>
  );
}
