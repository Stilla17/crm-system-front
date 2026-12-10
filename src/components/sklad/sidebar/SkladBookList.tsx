import type { Ref } from "react";

import { cn } from "src/lib/utils";
import type { PlacedBook } from "src/lib/warehouse-layout";
import { LIST_LIMIT, numberFormatter } from "../sklad-helpers";

type SkladBookListProps = {
  title: string;
  books: PlacedBook[];
  selectedId: string | null;
  /** Tanlangan qatorni ko'rinadigan joyga aylantirish uchun. */
  selectedItemRef: Ref<HTMLButtonElement>;
  isPending: boolean;
  /** Ma'lumot umuman olinmagan bo'lsa (avvalgisi ham yo'q). */
  isError: boolean;
  onRetry: () => void;
  onSelect: (book: PlacedBook) => void;
};

/** Filtrlangan kitoblar ro'yxati (birinchi LIST_LIMIT tasi). */
export function SkladBookList({
  title,
  books,
  selectedId,
  selectedItemRef,
  isPending,
  isError,
  onRetry,
  onSelect,
}: SkladBookListProps) {
  return (
    <>
      <div className="flex items-baseline justify-between">
        <h3 className="truncate text-[11px] font-semibold uppercase tracking-[0.08em] text-[#68717e]">
          {title}
        </h3>
        <span className="text-[12px] tabular-nums text-[#68717e]">
          {books.length} ta
        </span>
      </div>

      <ul className="-mx-1 flex min-h-25 flex-1 flex-col gap-0.5 overflow-auto px-1 max-lg:max-h-105">
        {isPending ? (
          <Message>MoySklad’dan kitoblar olinmoqda…</Message>
        ) : isError ? (
          <li className="flex flex-col items-start gap-2 px-2.5 py-3 text-[13px] text-[#c8471d]">
            MoySklad ma’lumotlarini olib bo‘lmadi.
            <button
              type="button"
              onClick={onRetry}
              className="h-8 rounded-lg border border-[#d6dbe3] bg-white px-3 text-[12px] text-[#536074] hover:bg-[#f8f9fb]"
            >
              Qayta urinish
            </button>
          </li>
        ) : books.length === 0 ? (
          <Message>
            Hech narsa topilmadi. Boshqa nom yoki kod bilan urinib ko‘ring.
          </Message>
        ) : (
          <>
            {books.slice(0, LIST_LIMIT).map((book) => {
              const isSelected = book.id === selectedId;
              return (
                <BookListItem
                  key={book.id}
                  book={book}
                  isSelected={isSelected}
                  buttonRef={isSelected ? selectedItemRef : undefined}
                  onSelect={onSelect}
                />
              );
            })}
            {books.length > LIST_LIMIT && (
              <li className="px-2.5 py-2 text-[12px] text-[#68717e]">
                Yana {numberFormatter.format(books.length - LIST_LIMIT)} ta —
                qidiruv yoki guruh bilan toraytiring.
              </li>
            )}
          </>
        )}
      </ul>
    </>
  );
}

function Message({ children }: { children: string }) {
  return <li className="px-2.5 py-3 text-[13px] text-[#68717e]">{children}</li>;
}

function BookListItem({
  book,
  isSelected,
  buttonRef,
  onSelect,
}: {
  book: PlacedBook;
  isSelected: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
  onSelect: (book: PlacedBook) => void;
}) {
  return (
    <li>
      <button
        ref={buttonRef}
        type="button"
        aria-current={isSelected}
        onClick={() => onSelect(book)}
        className={cn(
          "grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-2.5 rounded-[9px] px-2.5 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ef5a29]",
          isSelected ? "bg-[#fff0ea]" : "hover:bg-[#f4f5f7]",
        )}
      >
        <span className="truncate text-[13px] font-medium text-[#101318]">
          {book.name}
        </span>
        <span
          className={cn(
            "row-span-2 self-center rounded-md px-2 py-0.5 text-[12px] font-semibold tabular-nums",
            isSelected ? "bg-[#ef5a29] text-white" : "bg-[#eef0f3] text-[#29313c]",
          )}
        >
          {book.cell.code}
        </span>
        <span className="truncate text-[12px] text-[#68717e]">
          {book.sku} · {numberFormatter.format(book.quantity)} dona
        </span>
      </button>
    </li>
  );
}
