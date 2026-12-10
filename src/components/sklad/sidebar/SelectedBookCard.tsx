import type { PlacedBook } from "src/lib/warehouse-layout";
import { formatHeight, numberFormatter } from "../sklad-helpers";

type SelectedBookCardProps = {
  book: PlacedBook | null;
  /** 3D kamerani kitob joyiga yaqinlashtiradi. */
  onFocus: () => void;
  onClear: () => void;
};

/** Tanlangan kitob va uning ombordagi joyi (stilaj / seksiya / polka). */
export function SelectedBookCard({ book, onFocus, onClear }: SelectedBookCardProps) {
  return (
    <section
      aria-live="polite"
      className="shrink-0 rounded-xl border border-[#dfe2e7] bg-[#fafbfc] p-3.5"
    >
      {book ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold leading-5 text-[#101318]">
                {book.name}
              </h3>
              <p className="mt-1 text-[12px] text-[#68717e]">
                Qoldiq: {numberFormatter.format(book.quantity)} dona
              </p>
              <p className="mt-0.5 text-[12px] text-[#68717e]">
                Guruh: {book.group}
              </p>
              {book.isbn.length > 0 && (
                <p className="mt-0.5 text-[12px] text-[#68717e]">
                  ISBN: {book.isbn.join(", ")}
                </p>
              )}
            </div>
            <div className="shrink-0 text-[22px] font-semibold leading-none tabular-nums text-[#ef5a29]">
              {book.cell.code}
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-2">
            <Location label="Stilaj" value={book.cell.rack.code} />
            <Location label="Seksiya" value={book.cell.section + 1} />
            <Location label="Polka" value={book.cell.level + 1} />
          </dl>

          <p className="text-[12px] text-[#68717e]">
            Polka pastdan sanaladi, yerdan {formatHeight(book.cell.deckY)} m
            balandlikda.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onFocus}
              className="h-9 rounded-[10px] bg-[#e8622a] px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#d85620]"
            >
              Joyga yaqinlashish
            </button>
            <button
              type="button"
              onClick={onClear}
              className="h-9 rounded-[10px] border border-[#d6dbe3] bg-white px-3.5 text-[13px] text-[#536074] transition-colors hover:bg-[#f8f9fb]"
            >
              Tanlovni bekor qilish
            </button>
          </div>
        </div>
      ) : (
        <p className="text-[13px] text-[#68717e]">
          Kitobni ro‘yxatdan tanlang yoki 3D ko‘rinishda qutiga bosing.
        </p>
      )}
    </section>
  );
}

function Location({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-[#eef0f3] px-2.5 py-1.5">
      <dt className="text-[10px] uppercase tracking-[0.07em] text-[#68717e]">
        {label}
      </dt>
      <dd className="text-[17px] font-semibold tabular-nums text-[#101318]">
        {value}
      </dd>
    </div>
  );
}
