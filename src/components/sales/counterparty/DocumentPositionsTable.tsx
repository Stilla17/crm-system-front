"use client";

import { LoaderCircle, Pencil, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useUpdateDocumentPositions } from "src/hooks/counterparties/useCounterparties";
import { getErrorMessage } from "src/lib/error";
import { formatMoney, formatNumber } from "src/lib/formatters";
import type {
  CounterpartyDocumentDetail,
  CounterpartyDocumentPosition,
  CounterpartyDocumentType,
} from "src/types/counterparty-document.type";

/** Tahrirlanayotgan qator: inputlar matn ko'rinishida saqlanadi. */
type Draft = { quantity: string; price: string; discount: string; sum: string };

const round2 = (value: number) => Math.round(value * 100) / 100;
const lineSum = (quantity: number, price: number, discount: number) =>
  round2(quantity * price * (1 - discount / 100));
const toNumber = (value: string) =>
  value.trim() === "" ? NaN : Number(value.replace(/\s/g, "").replace(",", "."));

const draftFrom = (position: CounterpartyDocumentPosition): Draft => ({
  quantity: String(position.quantity),
  price: String(position.price),
  discount: String(position.discount ?? 0),
  sum: String(position.sum),
});

const inputClass =
  "h-9 w-full rounded-lg border border-[#d9dee7] px-2 text-right text-sm tabular-nums outline-none focus:border-[#e8622a] focus:ring-4 focus:ring-[#e8622a]/10 aria-invalid:border-red-400";

export function DocumentPositionsTable({
  customerId,
  type,
  document,
}: {
  customerId: string;
  type: CounterpartyDocumentType;
  document: CounterpartyDocumentDetail;
}) {
  const [search, setSearch] = useState("");
  const [drafts, setDrafts] = useState<Record<string, Draft> | null>(null);
  const updateMutation = useUpdateDocumentPositions();
  const editing = drafts !== null;
  const canEdit = type === "demand";

  const positions = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return document.positions;
    return document.positions.filter((position) =>
      [position.name, position.code, position.article].some((value) =>
        value?.toLowerCase().includes(query),
      ),
    );
  }, [document.positions, search]);

  /** Qatorning joriy (tahrirdagi yoki saqlangan) soni, narxi, summasi. */
  const valuesOf = (position: CounterpartyDocumentPosition) => {
    const draft = drafts?.[position.id];
    if (!draft) return { ...position, discount: position.discount ?? 0 };
    const quantity = toNumber(draft.quantity);
    const price = toNumber(draft.price);
    const discount = toNumber(draft.discount);
    return {
      quantity,
      price,
      discount,
      sum:
        Number.isFinite(quantity) &&
        Number.isFinite(price) &&
        Number.isFinite(discount)
          ? lineSum(quantity, price, discount)
          : NaN,
    };
  };

  const isInvalid = (position: CounterpartyDocumentPosition) => {
    const { quantity, price, discount } = valuesOf(position);
    return (
      !(quantity > 0) || !(price >= 0) || !(discount >= 0 && discount <= 100)
    );
  };

  const totalQuantity = positions.reduce(
    (sum, row) => sum + (valuesOf(row).quantity || 0),
    0,
  );
  const totalSum = positions.reduce(
    (sum, row) => sum + (valuesOf(row).sum || 0),
    0,
  );

  const startEditing = () =>
    setDrafts(
      Object.fromEntries(
        document.positions.map((position) => [position.id, draftFrom(position)]),
      ),
    );

  /**
   * Soni, narx yoki chegirma o'zgarsa summa; summa o'zgarsa narx (chegirmani
   * hisobga olib) qayta hisoblanadi.
   */
  const changeDraft = (
    position: CounterpartyDocumentPosition,
    field: keyof Draft,
    value: string,
  ) =>
    setDrafts((current) => {
      if (!current) return current;
      const next = { ...current[position.id], [field]: value };
      const quantity = toNumber(next.quantity);
      const discount = toNumber(next.discount);

      if (field === "sum") {
        const sum = toNumber(value);
        const divisor = quantity * (1 - discount / 100);
        if (Number.isFinite(sum) && divisor > 0) {
          next.price = String(round2(sum / divisor));
        }
      } else {
        const price = toNumber(next.price);
        if (
          Number.isFinite(quantity) &&
          Number.isFinite(price) &&
          Number.isFinite(discount)
        ) {
          next.sum = String(lineSum(quantity, price, discount));
        }
      }

      return { ...current, [position.id]: next };
    });

  const changes = editing
    ? document.positions.flatMap((position) => {
        const { quantity, price, discount } = valuesOf(position);
        return quantity === position.quantity &&
          price === position.price &&
          discount === (position.discount ?? 0)
          ? []
          : [
              {
                id: position.id,
                quantity,
                price: round2(price),
                discount: round2(discount),
              },
            ];
      })
    : [];
  const hasInvalid = editing && document.positions.some(isInvalid);

  const save = () => {
    if (changes.length === 0) {
      setDrafts(null);
      return;
    }

    updateMutation.mutate(
      { id: customerId, type, documentId: document.id, positions: changes },
      {
        onSuccess: () => {
          toast.success(
            `${formatNumber(changes.length)} ta tovar MoySklad’da yangilandi`,
          );
          setDrafts(null);
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  return (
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
            {editing &&
              changes.length > 0 &&
              ` · ${formatNumber(changes.length)} tasi o‘zgartirildi`}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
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
          {canEdit &&
            document.positions.length > 0 &&
            (editing ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDrafts(null)}
                  disabled={updateMutation.isPending}
                  className="h-10 rounded-[10px] border border-[#d9dee7] px-4 text-sm font-medium text-[#4f5967] transition hover:bg-[#f5f6f8] disabled:opacity-50"
                >
                  Bekor qilish
                </button>
                <button
                  type="button"
                  onClick={save}
                  disabled={updateMutation.isPending || hasInvalid}
                  className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[10px] bg-[#e8622a] px-4 text-sm font-semibold text-white transition hover:bg-[#cf5422] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {updateMutation.isPending && (
                    <LoaderCircle className="size-4 animate-spin" />
                  )}
                  Saqlash
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={startEditing}
                className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#d9dee7] px-4 text-sm font-medium text-[#4f5967] transition hover:bg-[#f5f6f8]"
              >
                <Pencil className="size-4" />
                Tahrirlash
              </button>
            ))}
        </div>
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
              <th scope="col" className="w-32 px-4 py-3 text-right font-medium">
                Soni
              </th>
              <th scope="col" className="w-36 px-4 py-3 text-right font-medium">
                Narxi
              </th>
              <th scope="col" className="w-28 px-4 py-3 text-right font-medium">
                Chegirma
              </th>
              <th scope="col" className="w-40 px-4 py-3 text-right font-medium">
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
              positions.map((position, index) => {
                const draft = drafts?.[position.id];
                const values = valuesOf(position);

                return (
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
                    {draft ? (
                      <>
                        <td className="px-4 py-2">
                          <input
                            inputMode="decimal"
                            value={draft.quantity}
                            onChange={(event) =>
                              changeDraft(position, "quantity", event.target.value)
                            }
                            aria-label={`${position.name} — soni`}
                            aria-invalid={!(values.quantity > 0)}
                            className={inputClass}
                          />
                        </td>
                        <td className="px-4 py-2">
                          <input
                            inputMode="decimal"
                            value={draft.price}
                            onChange={(event) =>
                              changeDraft(position, "price", event.target.value)
                            }
                            aria-label={`${position.name} — narxi`}
                            aria-invalid={!(values.price >= 0)}
                            className={inputClass}
                          />
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 text-right tabular-nums text-[#4f5967]">
                          {formatNumber(position.quantity)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-[#4f5967]">
                          {formatMoney(position.price)}
                        </td>
                      </>
                    )}
                    {draft ? (
                      <td className="px-4 py-2">
                        <div className="relative">
                          <input
                            inputMode="decimal"
                            value={draft.discount}
                            onChange={(event) =>
                              changeDraft(position, "discount", event.target.value)
                            }
                            aria-label={`${position.name} — chegirma, %`}
                            aria-invalid={
                              !(values.discount >= 0 && values.discount <= 100)
                            }
                            className={`${inputClass} pr-6`}
                          />
                          <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-[#8b94a2]">
                            %
                          </span>
                        </div>
                      </td>
                    ) : (
                      <td className="px-4 py-3 text-right tabular-nums text-[#4f5967]">
                        {position.discount
                          ? `${formatNumber(position.discount)}%`
                          : "—"}
                      </td>
                    )}
                    {draft ? (
                      <td className="px-4 py-2">
                        <input
                          inputMode="decimal"
                          value={draft.sum}
                          onChange={(event) =>
                            changeDraft(position, "sum", event.target.value)
                          }
                          aria-label={`${position.name} — summa`}
                          className={`${inputClass} font-medium`}
                        />
                      </td>
                    ) : (
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-[#2a2e34]">
                        {formatMoney(position.sum)}
                      </td>
                    )}
                  </tr>
                );
              })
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
      {editing && (
        <p className="border-t border-[#e5e7eb] px-4 py-3 text-xs text-[#8b94a2]">
          Soni, narx yoki chegirma o‘zgarsa summa qayta hisoblanadi; summani
          o‘zgartirsangiz — narx (chegirmani hisobga olib). Saqlangach o‘zgarish MoySklad’dagi otgruzkaga yoziladi.
        </p>
      )}
    </section>
  );
}
