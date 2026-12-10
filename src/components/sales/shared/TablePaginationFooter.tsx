import { formatNumber } from "src/lib/formatters";

type TablePaginationFooterProps = {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
};

const buttonClass =
  "h-9 rounded-lg border px-3 disabled:cursor-not-allowed disabled:opacity-40";

/** Jadval ostidagi "Jami" va Oldingi / Keyingi sahifalash. */
export function TablePaginationFooter({
  page,
  totalPages,
  total,
  onPageChange,
}: TablePaginationFooterProps) {
  const lastPage = Math.max(totalPages, 1);

  return (
    <div className="flex items-center justify-between border-t border-[#e5e7eb] px-4 py-3 text-sm">
      <span className="text-[#747d89]">Jami: {formatNumber(total)} ta</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={buttonClass}
        >
          Oldingi
        </button>
        <span className="min-w-20 text-center text-[#5f6875]">
          {page} / {lastPage}
        </span>
        <button
          type="button"
          disabled={page >= lastPage}
          onClick={() => onPageChange(page + 1)}
          className={buttonClass}
        >
          Keyingi
        </button>
      </div>
    </div>
  );
}
