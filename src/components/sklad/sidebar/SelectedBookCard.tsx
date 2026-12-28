"use client";

import { ChevronDown, LocateFixed, X } from "lucide-react";
import { useState } from "react";

import type { PlacedBook } from "src/lib/warehouse-layout";
import { formatHeight, numberFormatter } from "../sklad-helpers";

type SelectedBookCardProps = {
  book: PlacedBook;
  /** 3D kamerani kitob joyiga yaqinlashtiradi. */
  onFocus: () => void;
  onClear: () => void;
};

/**
 * Tanlangan kitob — 3D sahna ustida suzib turadigan ixcham panel. Joy kodi
 * (G-2-4) stilaj / seksiya / polkani bildiradi; guruh va ISBN "Batafsil"da.
 */
export function SelectedBookCard({ book, onFocus, onClear }: SelectedBookCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { cell } = book;

  return (
    <section
      aria-live="polite"
      aria-label="Tanlangan kitob"
      className="pointer-events-auto w-[min(360px,calc(100vw-48px))] rounded-xl border border-[#dfe2e7] bg-white/95 p-3 shadow-[0_8px_24px_rgba(16,19,24,0.12)] backdrop-blur-sm"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClear();
      }}
    >
      <div className="flex items-start gap-3">
        <div
          className="shrink-0 rounded-lg bg-[#fff1eb] px-2 py-1.5 text-center"
          title={`Stilaj ${cell.rack.code}, seksiya ${cell.section + 1}, polka ${cell.level + 1} (pastdan)`}
        >
          <p className="text-[18px] font-semibold leading-5 tabular-nums text-[#ef5a29]">
            {cell.code}
          </p>
          <p className="mt-0.5 text-[10px] leading-3 text-[#9a5a3f]">
            {formatHeight(cell.deckY)} m
          </p>
        </div>

        <div className="min-w-0 flex-1">
          <h3
            className="truncate text-[14px] font-semibold leading-5 text-[#101318]"
            title={book.name}
          >
            {book.name}
          </h3>
          <p className="mt-0.5 text-[12px] text-[#68717e]">
            Qoldiq:{" "}
            <span className="font-medium text-[#2a2e34]">
              {numberFormatter.format(book.quantity)} dona
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onClear}
          aria-label="Tanlovni bekor qilish"
          title="Yopish (Esc)"
          className="-mr-1 -mt-1 flex size-7 shrink-0 items-center justify-center rounded-md text-[#8a93a1] transition-colors hover:bg-[#f1f2f4] hover:text-[#101318]"
        >
          <X className="size-4" />
        </button>
      </div>

      {expanded && (
        <dl className="mt-2.5 space-y-1 border-t border-[#eceef1] pt-2.5 text-[12px] text-[#68717e]">
          <div className="flex gap-1.5">
            <dt>Joyi:</dt>
            <dd className="text-[#2a2e34]">
              {cell.rack.code} stilaj, {cell.section + 1}-seksiya,{" "}
              {cell.level + 1}-polka (pastdan, yerdan {formatHeight(cell.deckY)} m)
            </dd>
          </div>
          <div className="flex gap-1.5">
            <dt>Guruh:</dt>
            <dd className="text-[#2a2e34]">{book.group}</dd>
          </div>
          {book.isbn.length > 0 && (
            <div className="flex gap-1.5">
              <dt>ISBN:</dt>
              <dd className="break-all text-[#2a2e34]">{book.isbn.join(", ")}</dd>
            </div>
          )}
        </dl>
      )}

      <div className="mt-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={onFocus}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#e8622a] px-3 text-[12px] font-semibold text-white transition-colors hover:bg-[#d85620]"
        >
          <LocateFixed className="size-3.5" />
          Joyga yaqinlashish
        </button>
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[12px] text-[#536074] transition-colors hover:bg-[#f1f2f4]"
        >
          {expanded ? "Yig‘ish" : "Batafsil"}
          <ChevronDown
            className={`size-3.5 transition-transform ${expanded ? "rotate-180" : ""}`}
          />
        </button>
      </div>
    </section>
  );
}
