"use client";

import { LoaderCircle, PackagePlus, Search, Trash2, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { toast } from "sonner";

import CustomModal from "src/components/header/CustomModal";
import { AppSelect } from "src/components/others/AppSelect";
import {
  useCreateSupply,
  useSupplyAgents,
  useSupplyOrganizations,
  useSupplyProducts,
} from "src/hooks/warehouse/useSupply";
import { getErrorMessage } from "src/lib/error";
import { formatMoney, formatNumber } from "src/lib/formatters";
import type { SupplyAgent, SupplyProduct } from "src/types/warehouse.type";

const ORGANIZATION_STORAGE_KEY = "sklad.supply.organizationId";
const SEARCH_DEBOUNCE_MS = 300;

type Row = {
  product: SupplyProduct;
  /** Inputlar matn ko'rinishida (yozish paytida "1," kabi holatlar uchun). */
  quantity: string;
  price: string;
};

const toNumber = (value: string) =>
  value.trim() === ""
    ? NaN
    : Number(value.replace(/\s/g, "").replace(",", "."));

const inputClass =
  "h-9 w-full rounded-lg border border-[#d9dee7] px-2.5 text-sm outline-none focus:border-[#e8622a] focus:ring-4 focus:ring-[#e8622a]/10 aria-invalid:border-red-400";

function useDebounced(value: string) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [value]);
  return debounced;
}

/** "Prixod" tugmasi va kelgan kitoblarni qabul qilish oynasi. */
export function SupplyModal({ storeName }: { storeName?: string }) {
  const [open, setOpen] = useState(false);
  // Har ochilganda forma toza boshlanadi.
  const [formKey, setFormKey] = useState(0);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setFormKey((key) => key + 1);
          setOpen(true);
        }}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#e8622a] px-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#d85620]"
      >
        <PackagePlus className="size-4" />
        Prixod
      </button>

      <CustomModal
        open={open}
        onOpenChange={setOpen}
        widthClassName="max-w-3xl"
        title="Kitob qabul qilish (prixod)"
        description={`Kelgan kitoblar “${storeName ?? "Ombor"}” omboriga qo‘shiladi va MoySklad’da o‘tkazilgan приёмка yaratiladi.`}
      >
        <SupplyForm key={formKey} onDone={() => setOpen(false)} />
      </CustomModal>
    </>
  );
}

function SupplyForm({ onDone }: { onDone: () => void }) {
  const [organizationId, setOrganizationId] = useState(
    () =>
      (typeof window !== "undefined" &&
        window.localStorage.getItem(ORGANIZATION_STORAGE_KEY)) ||
      "",
  );
  const [agent, setAgent] = useState<SupplyAgent | null>(null);
  const [description, setDescription] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [submitted, setSubmitted] = useState(false);

  const organizationsQuery = useSupplyOrganizations(true);
  const createMutation = useCreateSupply();
  const organizations = organizationsQuery.data ?? [];
  // Eslab qolingan tashkilot arxivlangan bo'lsa, tanlov bo'sh qoladi.
  const activeOrganizationId = organizations.some(
    (organization) => organization.id === organizationId,
  )
    ? organizationId
    : "";

  const addProduct = (product: SupplyProduct) =>
    setRows((current) => {
      const existing = current.find((row) => row.product.id === product.id);
      if (existing) {
        // Qayta tanlansa — soni bittaga oshadi.
        return current.map((row) =>
          row === existing
            ? { ...row, quantity: String((toNumber(row.quantity) || 0) + 1) }
            : row,
        );
      }
      return [
        ...current,
        {
          product,
          quantity: "1",
          price: product.buyPrice ? String(product.buyPrice) : "",
        },
      ];
    });

  const updateRow = (id: string, patch: Partial<Row>) =>
    setRows((current) =>
      current.map((row) =>
        row.product.id === id ? { ...row, ...patch } : row,
      ),
    );

  const parsed = rows.map((row) => ({
    row,
    quantity: toNumber(row.quantity),
    price: toNumber(row.price),
  }));
  const invalidRows = parsed.filter(
    ({ quantity, price }) => !(quantity > 0) || !(price >= 0),
  );
  const totalQuantity = parsed.reduce(
    (sum, item) => sum + (item.quantity || 0),
    0,
  );
  const totalSum = parsed.reduce(
    (sum, item) => sum + (item.quantity || 0) * (item.price || 0),
    0,
  );

  const errors = [
    !activeOrganizationId && "Tashkilotni tanlang",
    !agent && "Yetkazuvchini tanlang",
    rows.length === 0 && "Kamida bitta kitob qo‘shing",
    invalidRows.length > 0 && "Soni 0 dan katta, narx bo‘sh bo‘lmasin",
  ].filter((error): error is string => Boolean(error));

  const submit = () => {
    setSubmitted(true);
    if (errors.length > 0 || !agent) return;

    createMutation.mutate(
      {
        organizationId: activeOrganizationId,
        agentId: agent.id,
        description: description.trim() || undefined,
        positions: parsed.map(({ row, quantity, price }) => ({
          productId: row.product.id,
          quantity,
          price: Math.round(price * 100) / 100,
        })),
      },
      {
        onSuccess: (supply) => {
          toast.success(`Prixod №${supply.number} MoySklad’da yaratildi`, {
            description: `${formatNumber(rows.length)} xil kitob, ${formatNumber(totalQuantity)} dona · ${formatMoney(supply.sum)} so‘m`,
          });
          onDone();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  return (
    <div className="mt-5 space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Tashkilot">
          <AppSelect
            value={activeOrganizationId || null}
            onChange={(value) => {
              setOrganizationId(value);
              window.localStorage.setItem(ORGANIZATION_STORAGE_KEY, value);
            }}
            options={organizations.map((organization) => ({
              value: organization.id,
              label: organization.name,
            }))}
            disabled={organizationsQuery.isPending}
            placeholder={
              organizationsQuery.isPending
                ? "Yuklanmoqda…"
                : "Tashkilotni tanlang"
            }
            hasError={submitted && !activeOrganizationId}
            className="h-10! rounded-[10px]!"
          />
          {organizationsQuery.isError && (
            <p className="mt-1 text-xs text-red-600">
              {getErrorMessage(organizationsQuery.error)}
            </p>
          )}
        </Field>

        <Field label="Yetkazuvchi">
          <AgentPicker
            value={agent}
            onChange={setAgent}
            invalid={submitted && !agent}
          />
        </Field>
      </div>

      <Field label="Kitob qo‘shish">
        <ProductSearch onPick={addProduct} />
      </Field>

      <div className="overflow-hidden rounded-xl border border-[#dfe2e7]">
        <div className="max-h-[38vh] overflow-y-auto">
          <table className="w-full border-collapse text-sm">
            <thead className="sticky top-0 bg-[#fafafa] text-left text-[11px] text-[#8b94a2]">
              <tr>
                <th className="px-3 py-2 font-medium">Kitob</th>
                <th className="w-24 px-3 py-2 text-right font-medium">Soni</th>
                <th className="w-32 px-3 py-2 text-right font-medium">
                  Kirim narxi
                </th>
                <th className="w-32 px-3 py-2 text-right font-medium">Summa</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eceef1]">
              {parsed.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-3 py-8 text-center text-sm text-[#8b94a2]"
                  >
                    Yuqoridagi qidiruvdan kelgan kitoblarni qo‘shing.
                  </td>
                </tr>
              ) : (
                parsed.map(({ row, quantity, price }) => (
                  <tr key={row.product.id}>
                    <td className="px-3 py-2">
                      <p className="line-clamp-2 font-medium text-[#2a2e34]">
                        {row.product.name}
                      </p>
                      <p className="text-xs text-[#8b94a2]">
                        {[row.product.sku, row.product.group]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        inputMode="decimal"
                        value={row.quantity}
                        onChange={(event) =>
                          updateRow(row.product.id, {
                            quantity: event.target.value,
                          })
                        }
                        aria-label={`${row.product.name} — soni`}
                        aria-invalid={submitted && !(quantity > 0)}
                        className={`${inputClass} text-right tabular-nums`}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        inputMode="decimal"
                        value={row.price}
                        onChange={(event) =>
                          updateRow(row.product.id, {
                            price: event.target.value,
                          })
                        }
                        placeholder="0"
                        aria-label={`${row.product.name} — kirim narxi`}
                        aria-invalid={submitted && !(price >= 0)}
                        className={`${inputClass} text-right tabular-nums`}
                      />
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-right font-medium tabular-nums text-[#2a2e34]">
                      {quantity > 0 && price >= 0
                        ? formatMoney(quantity * price)
                        : "—"}
                    </td>
                    <td className="px-1 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setRows((current) =>
                            current.filter((item) => item !== row),
                          )
                        }
                        aria-label={`${row.product.name} — olib tashlash`}
                        className="flex size-8 items-center justify-center rounded-lg text-[#8a93a1] transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {parsed.length > 0 && (
          <div className="flex justify-between border-t border-[#dfe2e7] bg-[#fafafa] px-3 py-2.5 text-sm font-semibold text-[#20242a]">
            <span>
              Jami: {formatNumber(rows.length)} xil,{" "}
              {formatNumber(totalQuantity)} dona
            </span>
            <span className="tabular-nums">{formatMoney(totalSum)} so‘m</span>
          </div>
        )}
      </div>

      <Field label="Izoh (ixtiyoriy)">
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={500}
          placeholder="Masalan: bosmaxonadan 2-partiya"
          className={`${inputClass} h-10`}
        />
      </Field>

      {submitted && errors.length > 0 && (
        <p className="text-sm text-red-600">{errors.join(" · ")}</p>
      )}

      <div className="flex flex-col-reverse gap-2 border-t border-[#eceef1] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#8b94a2]">
          Saqlangach qoldiq darhol oshadi va 3D omborda ko‘rinadi.
        </p>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onDone}
            disabled={createMutation.isPending}
            className="h-10 rounded-[10px] border border-[#d9dee7] px-4 text-sm font-medium text-[#4f5967] transition hover:bg-[#f5f6f8] disabled:opacity-50"
          >
            Bekor qilish
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={createMutation.isPending}
            className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#e8622a] px-4 text-sm font-semibold text-white transition hover:bg-[#cf5422] disabled:opacity-60"
          >
            {createMutation.isPending && (
              <LoaderCircle className="size-4 animate-spin" />
            )}
            Prixod qilish
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-[#4f5967]">{label}</p>
      {children}
    </div>
  );
}

/** MoySklad kontragentlari ichidan nom/INN/telefon bo'yicha tanlash. */
function AgentPicker({
  value,
  onChange,
  invalid,
}: {
  value: SupplyAgent | null;
  onChange: (agent: SupplyAgent | null) => void;
  invalid: boolean;
}) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const debounced = useDebounced(search);
  const { data, isFetching } = useSupplyAgents(debounced, open);

  if (value) {
    return (
      <div className="flex h-10 items-center justify-between gap-2 rounded-[10px] border border-[#d9dee7] bg-[#fafbfc] px-3 text-sm">
        <span
          className="truncate font-medium text-[#2a2e34]"
          title={value.name}
        >
          {value.name}
        </span>
        <button
          type="button"
          onClick={() => onChange(null)}
          aria-label="Yetkazuvchini o‘zgartirish"
          className="flex size-6 shrink-0 items-center justify-center rounded text-[#8a93a1] hover:bg-[#eef0f3] hover:text-[#101318]"
        >
          <X className="size-3.5" />
        </button>
      </div>
    );
  }

  return (
    <SearchDropdown
      value={search}
      onValueChange={setSearch}
      open={open}
      onOpenChange={setOpen}
      placeholder="Nashriyot, bosmaxona yoki INN"
      invalid={invalid}
      loading={isFetching}
      items={(data ?? []).map((agent) => ({
        id: agent.id,
        title: agent.name,
        subtitle: [agent.inn && `INN ${agent.inn}`, agent.phone]
          .filter(Boolean)
          .join(" · "),
        onPick: () => onChange(agent),
      }))}
      emptyText="Kontragent topilmadi"
    />
  );
}

/** MoySklad tovarlari ichidan nom, kod yoki ISBN bo'yicha qidirib qo'shish. */
function ProductSearch({
  onPick,
}: {
  onPick: (product: SupplyProduct) => void;
}) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const debounced = useDebounced(search);
  const { data, isFetching } = useSupplyProducts(debounced);
  const ready = debounced.trim().length >= 2;

  return (
    <SearchDropdown
      value={search}
      onValueChange={setSearch}
      open={open && ready}
      onOpenChange={setOpen}
      placeholder="Kitob nomi, kodi yoki ISBN (kamida 2 belgi)"
      loading={isFetching}
      keepOpenOnPick
      items={(data ?? []).map((product) => ({
        id: product.id,
        title: product.name,
        subtitle: [
          product.sku,
          product.group,
          product.buyPrice !== undefined &&
            `kirim: ${formatMoney(product.buyPrice)}`,
        ]
          .filter(Boolean)
          .join(" · "),
        onPick: () => onPick(product),
      }))}
      emptyText="MoySklad’da topilmadi. Yangi kitob avval mahsulotlar bo‘limida yaratiladi."
    />
  );
}

type DropdownItem = {
  id: string;
  title: string;
  subtitle?: string;
  onPick: () => void;
};

function SearchDropdown({
  value,
  onValueChange,
  open,
  onOpenChange,
  placeholder,
  items,
  loading,
  emptyText,
  invalid = false,
  keepOpenOnPick = false,
}: {
  value: string;
  onValueChange: (value: string) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placeholder: string;
  items: DropdownItem[];
  loading: boolean;
  emptyText: string;
  invalid?: boolean;
  keepOpenOnPick?: boolean;
}) {
  const [active, setActive] = useState(0);
  const listId = useId();
  const activeIndex = Math.min(active, Math.max(items.length - 1, 0));

  const pick = (item: DropdownItem) => {
    item.onPick();
    if (!keepOpenOnPick) onOpenChange(false);
  };

  return (
    <div className="relative">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#9aa2ae]"
      />
      <input
        type="search"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={invalid}
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={() => onOpenChange(true)}
        // Ro'yxatdagi bosish blur'dan keyin ham ishlashi uchun kechiktiriladi.
        onBlur={() => setTimeout(() => onOpenChange(false), 150)}
        onChange={(event) => {
          onValueChange(event.target.value);
          setActive(0);
          onOpenChange(true);
        }}
        onKeyDown={(event) => {
          if (!open || items.length === 0) return;
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActive((activeIndex + 1) % items.length);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActive((activeIndex - 1 + items.length) % items.length);
          } else if (event.key === "Enter") {
            event.preventDefault();
            pick(items[activeIndex]);
          }
        }}
        className={`${inputClass} h-10 pl-9`}
      />
      {loading && (
        <LoaderCircle className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-[#9aa2ae]" />
      )}
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 top-full z-10 mt-1 max-h-64 overflow-y-auto rounded-[10px] border border-[#dfe2e7] bg-white py-1 shadow-[0_12px_32px_rgba(16,19,24,0.14)]"
        >
          {items.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-[#8b94a2]">
              {loading ? "Qidirilmoqda…" : emptyText}
            </li>
          ) : (
            items.map((item, index) => (
              <li
                key={item.id}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => pick(item)}
                className={`cursor-pointer px-3 py-2 ${index === activeIndex ? "bg-[#fff1eb]" : ""}`}
              >
                <p className="truncate text-sm font-medium text-[#2a2e34]">
                  {item.title}
                </p>
                {item.subtitle && (
                  <p className="truncate text-xs text-[#8b94a2]">
                    {item.subtitle}
                  </p>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
