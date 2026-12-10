"use client";

import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { toast } from "sonner";
import CustomModal from "src/components/header/CustomModal";
import { AppSelect } from "src/components/others/AppSelect";
import type { SelectOption } from "src/components/others/AppSelect";
import {
  useCounterpartyGroups,
  useCreateCounterparty,
  useUpdateCounterparty,
} from "src/hooks/counterparties/useCounterparties";
import { getErrorMessage } from "src/lib/error";
import type {
  Counterparty,
  CounterpartyCompanyType,
  CounterpartyFormValues,
} from "src/types/counterparty.type";

export const companyTypeLabels: Record<CounterpartyCompanyType, string> = {
  legal: "Yuridik shaxs",
  entrepreneur: "Yakka tadbirkor",
  individual: "Jismoniy shaxs",
};

const companyTypeOptions: SelectOption<CounterpartyCompanyType>[] = (
  Object.entries(companyTypeLabels) as [CounterpartyCompanyType, string][]
).map(([value, label]) => ({ value, label }));

/** Telefonning +998 dan keyingi (mahalliy) raqamlari, ko‘pi bilan 9 ta. */
const getLocalPhoneDigits = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return (digits.startsWith("998") ? digits.slice(3) : digits).slice(0, 9);
};

/** "+998 90 123 45 67" ko‘rinishidagi mask. Bo‘sh qiymat bo‘sh qoladi. */
export const formatUzPhone = (value: string) => {
  const local = getLocalPhoneDigits(value);
  if (!local) return "";

  const parts = [
    local.slice(0, 2),
    local.slice(2, 5),
    local.slice(5, 7),
    local.slice(7, 9),
  ].filter(Boolean);

  return `+998 ${parts.join(" ")}`;
};

const toFormValues = (customer?: Counterparty): CounterpartyFormValues => ({
  name: customer?.name ?? "",
  companyType: customer?.companyType ?? "legal",
  groupId: customer?.groupId ?? "",
  legalTitle: customer?.legalTitle ?? "",
  phone: formatUzPhone(customer?.phone ?? ""),
  inn: customer?.inn ?? "",
  actualAddress: customer?.actualAddress ?? "",
  legalAddress: customer?.legalAddress ?? "",
  description: customer?.description ?? "",
});

const inputClassName =
  "h-10 w-full rounded-[10px] border border-[#d9dee7] bg-white px-3 text-sm text-[#2a2e34] outline-none transition focus:border-[#e8622a] focus:ring-4 focus:ring-[#e8622a]/10";

type CounterpartyFormModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Berilsa — tahrirlash, aks holda yangi mijoz. */
  customer?: Counterparty;
};

export function CounterpartyFormModal({
  open,
  onOpenChange,
  customer,
}: CounterpartyFormModalProps) {
  return (
    <CustomModal
      open={open}
      onOpenChange={onOpenChange}
      widthClassName="max-w-2xl"
      title={customer ? "Mijozni tahrirlash" : "Yangi optom mijoz"}
      description={
        customer
          ? "O‘zgarishlar MoySklad’dagi kontragentga ham yoziladi."
          : "Mijoz MoySklad’da tanlangan otdelda yuridik shaxs sifatida yaratiladi."
      }
    >
      {/* key: har ochilganda forma tanlangan mijoz qiymatlari bilan qayta boshlanadi. */}
      {open && (
        <CounterpartyForm
          key={customer?.id ?? "new"}
          customer={customer}
          onDone={() => onOpenChange(false)}
        />
      )}
    </CustomModal>
  );
}

function CounterpartyForm({
  customer,
  onDone,
}: {
  customer?: Counterparty;
  onDone: () => void;
}) {
  const [values, setValues] = useState(() => toFormValues(customer));
  const groupsQuery = useCounterpartyGroups();
  const groupOptions: SelectOption[] = (groupsQuery.data ?? []).map(
    (group) => ({ value: group.id, label: group.name }),
  );
  const createMutation = useCreateCounterparty();
  const updateMutation = useUpdateCounterparty();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const setField =
    <K extends keyof CounterpartyFormValues>(field: K) =>
    (value: CounterpartyFormValues[K]) =>
      setValues((current) => ({ ...current, [field]: value }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmed = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, value.trim()]),
    ) as CounterpartyFormValues;

    if (!trimmed.name) {
      toast.error("Mijoz nomini kiriting");
      return;
    }

    if (trimmed.phone && getLocalPhoneDigits(trimmed.phone).length !== 9) {
      toast.error("Telefon raqamini to‘liq kiriting: +998 90 123 45 67");
      return;
    }

    const onError = (error: unknown) => toast.error(getErrorMessage(error));

    if (customer) {
      // Faqat o‘zgargan maydonlar yuboriladi (bo‘sh satr — qiymatni tozalash).
      const initial = toFormValues(customer);
      const changed = Object.fromEntries(
        Object.entries(trimmed).filter(
          ([key, value]) =>
            value !== initial[key as keyof CounterpartyFormValues],
        ),
      ) as Partial<CounterpartyFormValues>;

      if (Object.keys(changed).length === 0) {
        onDone();
        return;
      }

      updateMutation.mutate(
        { id: customer.id, values: changed },
        {
          onSuccess: () => {
            toast.success("Mijoz ma’lumotlari yangilandi");
            onDone();
          },
          onError,
        },
      );
      return;
    }

    // Yangi mijozda bo‘sh maydonlar yuborilmaydi.
    const payload = Object.fromEntries(
      Object.entries(trimmed).filter(([, value]) => value !== ""),
    ) as CounterpartyFormValues;

    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success("Optom mijoz yaratildi");
        onDone();
      },
      onError,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Mijoz nomi" required className="sm:col-span-2">
          <input
            value={values.name}
            onChange={(event) => setField("name")(event.target.value)}
            placeholder="Masalan: Baraka Savdo"
            maxLength={255}
            autoFocus
            required
            className={inputClassName}
          />
        </Field>

        <Field label="Turi">
          <AppSelect<CounterpartyCompanyType>
            value={values.companyType}
            onChange={setField("companyType")}
            options={companyTypeOptions}
            className="h-10! rounded-[10px]! border-[#d9dee7]! bg-white! px-3! text-[#2a2e34]!"
          />
        </Field>

        <Field label="Otdel (Владелец-отдел)">
          <AppSelect
            value={values.groupId || null}
            onChange={setField("groupId")}
            options={groupOptions}
            disabled={groupsQuery.isPending || groupsQuery.isError}
            placeholder={
              groupsQuery.isPending
                ? "Yuklanmoqda…"
                : groupsQuery.isError
                  ? "Otdellar yuklanmadi"
                  : customer
                    ? "Tanlang"
                    : "Менежер и касса (standart)"
            }
            className="h-10! rounded-[10px]! border-[#d9dee7]! bg-white! px-3! text-[#2a2e34]!"
          />
        </Field>

        <Field label="INN (STIR)" className="sm:col-span-2">
          <input
            value={values.inn}
            onChange={(event) =>
              setField("inn")(event.target.value.replace(/\D/g, ""))
            }
            inputMode="numeric"
            maxLength={14}
            placeholder="123456789"
            className={inputClassName}
          />
        </Field>

        <Field label="Yuridik nomi" className="sm:col-span-2">
          <input
            value={values.legalTitle}
            onChange={(event) => setField("legalTitle")(event.target.value)}
            placeholder="“Baraka Savdo” MCHJ"
            className={inputClassName}
          />
        </Field>

        <Field label="Telefon" className="sm:col-span-2">
          <input
            value={values.phone}
            onChange={(event) =>
              setField("phone")(formatUzPhone(event.target.value))
            }
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+998 90 123 45 67"
            className={inputClassName}
          />
        </Field>

        <Field label="Manzil" className="sm:col-span-2">
          <input
            value={values.actualAddress}
            onChange={(event) => setField("actualAddress")(event.target.value)}
            placeholder="Shahar, ko‘cha, uy"
            maxLength={255}
            className={inputClassName}
          />
        </Field>

        <Field label="Yuridik manzil" className="sm:col-span-2">
          <input
            value={values.legalAddress}
            onChange={(event) => setField("legalAddress")(event.target.value)}
            maxLength={255}
            className={inputClassName}
          />
        </Field>

        <Field label="Izoh" className="sm:col-span-2">
          <textarea
            value={values.description}
            onChange={(event) => setField("description")(event.target.value)}
            rows={3}
            className={`${inputClassName} h-auto resize-y py-2`}
          />
        </Field>
      </div>

      <div className="flex justify-end gap-2 border-t border-[#eceef1] pt-4">
        <button
          type="button"
          onClick={onDone}
          disabled={isSaving}
          className="h-10 rounded-[10px] border border-[#d9dee7] px-4 text-sm font-medium text-[#4f5967] transition hover:bg-[#f5f6f8] disabled:opacity-50"
        >
          Bekor qilish
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-[#e8622a] px-4 text-sm font-semibold text-white transition hover:bg-[#cf5422] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving && <LoaderCircle className="size-4 animate-spin" />}
          {customer ? "Saqlash" : "Yaratish"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-xs font-medium text-[#4f5967]">
        {label}
        {required && <span className="text-[#e8622a]"> *</span>}
      </span>
      {children}
    </label>
  );
}
