"use client";

import { Check, ChevronDown, LoaderCircle, Plus, Search, X } from "lucide-react";
import { useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "src/components/ui/Popover";

export type SearchableOption = { value: string; label: string };

type SearchableSelectProps = {
  value: string;
  onChange: (value: string) => void;
  options: SearchableOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  /** Berilsa tanlovni tozalash tugmasi chiqadi (qiymat "" bo'ladi). */
  clearable?: boolean;
  disabled?: boolean;
  /**
   * Berilsa, qidiruvdagi matn ro'yxatda bo'lmasa "qo'shish" bandi chiqadi.
   * Yangi variantning value'sini qaytaradi (u darhol tanlanadi).
   */
  onCreate?: (label: string) => Promise<string>;
  /** "Qo'shish" bandi matni, masalan: `«${label}» janrini qo'shish`. */
  createLabel?: (label: string) => string;
};

/** Ko'p variantli tanlov: ochilganda qidiruv maydoni bilan. */
export function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = "Tanlang",
  searchPlaceholder = "Qidirish...",
  clearable = false,
  disabled = false,
  onCreate,
  createLabel = (label) => `«${label}» qo‘shish`,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const selected = options.find((option) => option.value === value);
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filtered = normalizedQuery
    ? options.filter((option) =>
        option.label.toLocaleLowerCase().includes(normalizedQuery),
      )
    : options;
  const canCreate =
    Boolean(onCreate) &&
    normalizedQuery.length > 0 &&
    !options.some(
      (option) => option.label.trim().toLocaleLowerCase() === normalizedQuery,
    );

  const select = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
    setQuery("");
  };

  const create = async () => {
    if (!onCreate || isCreating) return;
    setIsCreating(true);
    try {
      select(await onCreate(query.trim()));
    } catch {
      // Xato xabarini onCreate o'zi ko'rsatadi; ro'yxat ochiq qoladi.
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setQuery("");
      }}
    >
      <div className="relative">
        <PopoverTrigger
          disabled={disabled}
          className="flex h-10 w-full items-center justify-between gap-2 rounded-[10px] border border-[#d9dee7] bg-white px-3 text-left text-sm text-[#2a2e34] outline-none transition hover:border-[#cbd0d7] focus-visible:border-[#e8622a] focus-visible:ring-4 focus-visible:ring-[#e8622a]/10 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span
            className={`min-w-0 truncate ${selected ? "" : "text-[#9aa2ae]"} ${clearable && selected ? "pr-6" : ""}`}
          >
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown className="size-4 shrink-0 text-[#748093]" />
        </PopoverTrigger>
        {clearable && selected && !disabled && (
          <button
            type="button"
            aria-label="Tanlovni tozalash"
            onClick={() => onChange("")}
            className="absolute right-8 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded text-[#9aa2ae] hover:bg-[#f1f2f4] hover:text-[#4b5360]"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <PopoverContent
        align="start"
        className="z-60 w-(--anchor-width) min-w-64 gap-1.5 rounded-xl border border-[#e1e4e9] bg-white p-1.5 shadow-lg ring-0"
      >
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[#9aa2ae]" />
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (filtered.length === 1) select(filtered[0].value);
                else if (filtered.length === 0 && canCreate) void create();
              }
            }}
            placeholder={searchPlaceholder}
            className="h-9 w-full rounded-lg border border-[#e1e4e9] pl-8 pr-2 text-sm outline-none focus:border-[#e8622a]"
          />
        </div>
        <div role="listbox" className="max-h-64 overflow-y-auto">
          {filtered.length === 0 && !canCreate && (
            <p className="px-3 py-6 text-center text-xs text-[#8b94a2]">
              Hech narsa topilmadi
            </p>
          )}
          {filtered.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              onClick={() => select(option.value)}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm text-[#30272a] hover:bg-[#f4f5f7]"
            >
              <span className="min-w-0 break-words">{option.label}</span>
              {option.value === value && (
                <Check className="size-4 shrink-0 text-[#e8622a]" />
              )}
            </button>
          ))}
          {canCreate && (
            <button
              type="button"
              onClick={() => void create()}
              disabled={isCreating}
              className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-[#eef0f3] px-3 py-2 text-left text-sm font-medium text-[#e8622a] hover:bg-[#fff4ee] disabled:opacity-60"
            >
              {isCreating ? (
                <LoaderCircle className="size-4 shrink-0 animate-spin" />
              ) : (
                <Plus className="size-4 shrink-0" />
              )}
              <span className="min-w-0 wrap-break-word">
                {createLabel(query.trim())}
              </span>
            </button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
