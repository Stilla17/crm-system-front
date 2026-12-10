import { LoaderCircle, Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { ProductBranchAnalysisPopover } from "src/components/sales/ProductBranchAnalysisPopover";
import { formatMonth } from "src/lib/employee-profile-formatters";
import { formatDate, formatMoney, formatNumber } from "src/lib/formatters";
import type { BranchProduct } from "src/types/moysklad.type";
import { AbcBadge } from "./AbcBadge";
import { MonthlySalesCell } from "./MonthlySalesCell";

export type ProductsTableRow = BranchProduct & {
  /** Jadvalda alohida qator bo'lishi uchun (umumiy ro'yxatda filial bilan). */
  rowKey: string;
  /** Filiallar tahlili oynasi uchun; berilmasa nom oddiy matn bo'ladi. */
  analysisBranchId?: string;
  /** Berilsa "Filial" ustuni ko'rsatiladi. */
  branchName?: string;
  /** Nashriyot qatori: "Do'konga kelgan" katagi bo'sh qoladi. */
  hideReceived?: boolean;
};

type ProductsTableProps = {
  rows: ProductsTableRow[];
  /** Oy ustunlari (YYYY-MM), eskisidan yangisiga. Har biri faqat o'z oyidagi sotuv. */
  salesMonths?: string[];
  /** Tartib raqami shu sondan boshlanadi (sahifalash uchun). */
  startIndex?: number;
  showIndex?: boolean;
  showBranch?: boolean;
  /** "Do'konga kelgan" ustuni (nashriyotlarda yashiriladi). */
  showReceived?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  /** Berilsa (ruxsat bo'lsa) qator oxirida tahrirlash tugmasi chiqadi. */
  onEdit?: (product: ProductsTableRow) => void;
  /** Berilsa qator oxirida o'chirish (MoySklad'da arxivlash) tugmasi chiqadi. */
  onArchive?: (product: ProductsTableRow) => void;
};

/** Mahsulotlar jadvali: filial sahifasi va umumiy mahsulotlar uchun. */
export function ProductsTable({
  rows,
  salesMonths = [],
  startIndex = 1,
  showIndex = false,
  showBranch = false,
  showReceived = true,
  isLoading = false,
  isError = false,
  onEdit,
  onArchive,
}: ProductsTableProps) {
  const showActions = Boolean(onEdit || onArchive);
  const columnCount =
    5 +
    salesMonths.length +
    Number(showIndex) +
    Number(showBranch) +
    Number(showReceived) +
    Number(showActions);

  const renderMessage = (content: ReactNode, className = "text-[#747d89]") => (
    <tr>
      <td
        colSpan={columnCount}
        className={`px-4 py-12 text-center whitespace-normal ${className}`}
      >
        {content}
      </td>
    </tr>
  );

  return (
    <div className="overflow-x-auto">
      {/* Qat'iy min-width yo'q: jadval konteynerga sig'adi, uzun nomlar
          keyingi qatorga o'tadi. Juda tor ekranda overflow-x-auto zaxira. */}
      <table className="w-full border-collapse text-sm">
        <thead className="bg-[#fafafa] text-left text-xs whitespace-nowrap text-[#8b94a2]">
          <tr>
            {showIndex && <th className="w-14 px-4 py-3 text-right">№</th>}
            {/* Bo'sh joyni nom ustuni oladi, lekin 12rem dan toraymaydi */}
            <th className="w-full min-w-48 px-4 py-3">Mahsulot</th>
            {showBranch && <th className="px-4 py-3">Filial</th>}
            <th className="px-4 py-3">ABC holati</th>
            <th className="px-4 py-3 text-right">Mavjud</th>
            <th
              title="MoySklad себестоимость: bir dona tannarxi"
              className="whitespace-nowrap px-4 py-3 text-right"
            >
              Tannarx, so‘m
            </th>
            {salesMonths.map((month) => (
              <th
                key={month}
                title={`${formatMonth(month)} oyida sotilgan (faqat shu oy)`}
                className="whitespace-nowrap px-4 py-3 text-right"
              >
                {formatMonth(month)}
              </th>
            ))}
            {showReceived && (
              <th className="px-4 py-3 text-right">Do‘konga kelgan</th>
            )}
            <th className="px-4 py-3 text-right">Oxirgi sotuv</th>
            {showActions && (
              <th className="w-20 px-2 py-3">
                <span className="sr-only">Amallar</span>
              </th>
            )}
          </tr>
        </thead>
        {/* Raqam/sana kataklari bitta qatorda; faqat nom va filial bo'linadi */}
        <tbody className="divide-y divide-[#eceef1] whitespace-nowrap">
          {isLoading &&
            renderMessage(
              <>
                <LoaderCircle className="mr-2 inline size-4 animate-spin" />
                Mahsulotlar yuklanmoqda...
              </>,
            )}
          {!isLoading &&
            isError &&
            renderMessage(
              "Mahsulotlarni olib bo‘lmadi. Sahifani yangilab qayta urinib ko‘ring.",
              "text-red-600",
            )}
          {!isLoading &&
            !isError &&
            rows.length === 0 &&
            renderMessage("Tanlangan filter bo‘yicha mahsulot topilmadi.")}

          {!isLoading &&
            !isError &&
            rows.map((product, index) => (
              <tr key={product.rowKey} className="hover:bg-[#fafbfc]">
                {showIndex && (
                  <td className="px-4 py-3 text-right tabular-nums text-[#8b94a2]">
                    {startIndex + index}
                  </td>
                )}
                <td className="px-4 py-3 font-medium whitespace-normal text-[#2a2e34]">
                  {product.analysisBranchId ? (
                    <ProductBranchAnalysisPopover
                      branchId={product.analysisBranchId}
                      productId={product.id}
                      productName={product.name}
                    />
                  ) : (
                    product.name
                  )}
                  {product.genre && (
                    <p className="mt-0.5 text-[11px] font-normal text-[#8b94a2]">
                      {product.genre}
                    </p>
                  )}
                </td>
                {showBranch && (
                  <td className="min-w-32 px-4 py-3 whitespace-normal text-[#4b5360]">
                    {product.branchName}
                  </td>
                )}
                <td className="px-4 py-3">
                  <AbcBadge code={product.abcClass ?? "C"} />
                </td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums">
                  {formatNumber(product.available)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-[#4b5360]">
                  {formatMoney(product.costPrice)}
                </td>
                {salesMonths.map((month, monthIndex) => {
                  const getQuantity = (value: string) =>
                    product.monthlySales?.find((sale) => sale.month === value)
                      ?.quantity ?? 0;
                  const previousMonth = salesMonths[monthIndex - 1];

                  return (
                    <MonthlySalesCell
                      key={month}
                      month={month}
                      quantity={getQuantity(month)}
                      previous={
                        previousMonth
                          ? {
                              month: previousMonth,
                              quantity: getQuantity(previousMonth),
                            }
                          : undefined
                      }
                    />
                  );
                })}
                {showReceived && (
                  <td className="px-4 py-3 text-right text-[#747d89]">
                    {/* Aralash ro'yxatda nashriyot qatorida kirim sanasi yo'q. */}
                    {product.hideReceived
                      ? "—"
                      : formatDate(product.lastReceivedAt, "Kirim topilmadi")}
                  </td>
                )}
                <td className="px-4 py-3 text-right text-[#747d89]">
                  {formatDate(product.lastSoldAt, "90 kunda sotilmagan")}
                </td>
                {showActions && (
                  <td className="px-2 py-3">
                    <div className="flex justify-end gap-1">
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(product)}
                          title="Tahrirlash (MoySklad’da ham o‘zgaradi)"
                          aria-label={`${product.name} — tahrirlash`}
                          className="flex size-8 items-center justify-center rounded-lg text-[#8b94a2] transition hover:bg-[#f1f2f4] hover:text-[#e8622a]"
                        >
                          <Pencil className="size-4" />
                        </button>
                      )}
                      {onArchive && (
                        <button
                          type="button"
                          onClick={() => onArchive(product)}
                          title="O‘chirish (MoySklad’da arxivlanadi)"
                          aria-label={`${product.name} — o‘chirish`}
                          className="flex size-8 items-center justify-center rounded-lg text-[#8b94a2] transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
