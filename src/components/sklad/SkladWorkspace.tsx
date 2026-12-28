"use client";

import dynamic from "next/dynamic";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";

import { useWarehouseBooks } from "src/hooks/warehouse/useWarehouseBooks";
import { createBookMatcher, placeBooks, type PlacedBook } from "src/lib/warehouse-layout";
import { SelectedBookCard } from "./sidebar/SelectedBookCard";
import { SkladBookList } from "./sidebar/SkladBookList";
import { SkladGroupFilter } from "./sidebar/SkladGroupFilter";
import { SkladSidebarHeader } from "./sidebar/SkladSidebarHeader";
import { getBookGroups, sortBooksByName, timeFormatter } from "./sklad-helpers";

// three.js (~600 KB) faqat shu sahifada va faqat brauzerda yuklanadi.
const WarehouseScene = dynamic(
  () => import("./WarehouseScene").then((module) => module.WarehouseScene),
  {
    ssr: false,
    loading: () => (
      <div className="grid min-h-80 place-items-center rounded-[14px] border border-[#dfe2e7] bg-[#e9ecef] text-[14px] text-[#586273]">
        3D ko‘rinish yuklanmoqda…
      </div>
    ),
  },
);

export function SkladWorkspace() {
  const { data, error, isPending, isFetching, refetch } = useWarehouseBooks();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);
  const selectedItemRef = useRef<HTMLButtonElement>(null);

  const books = useMemo(() => placeBooks(data?.products ?? []), [data?.products]);
  // Nom bo'yicha tartib faqat ma'lumot yangilanganda; qidiruvda faqat filtr.
  const booksByName = useMemo(() => sortBooksByName(books), [books]);
  const bookById = useMemo(() => new Map(books.map((book) => [book.id, book])), [books]);
  const groups = useMemo(() => getBookGroups(books), [books]);
  const selected = selectedId ? (bookById.get(selectedId) ?? null) : null;

  // Yangilanishdan keyin guruh yo'qolib qolsa, filtr o'zi bekor bo'ladi.
  const activeGroup =
    selectedGroup && groups.some((group) => group.name === selectedGroup)
      ? selectedGroup
      : null;

  const filteredBooks = useMemo(() => {
    const matches = createBookMatcher(deferredQuery);
    return booksByName.filter(
      (book) => (!activeGroup || book.group === activeGroup) && matches(book),
    );
  }, [activeGroup, booksByName, deferredQuery]);
  const filterActive = deferredQuery.trim().length > 0 || activeGroup !== null;
  const matchingIds = useMemo(
    () => new Set(filterActive ? filteredBooks.map((book) => book.id) : []),
    [filterActive, filteredBooks],
  );

  const selectAndFocus = (book: PlacedBook, scroll = false) => {
    setSelectedId(book.id);
    setFocusRequest((request) => request + 1);
    if (scroll) {
      requestAnimationFrame(() =>
        selectedItemRef.current?.scrollIntoView({ block: "nearest" }),
      );
    }
  };

  const selectGroup = (groupName: string | null) => {
    setSelectedGroup(groupName);
    setQuery("");
    const firstBook = groupName
      ? booksByName.find((book) => book.group === groupName)
      : undefined;
    if (firstBook) selectAndFocus(firstBook, true);
  };

  return (
    <div className="grid h-[calc(100svh-120px)] min-h-140 grid-cols-1 gap-4 max-lg:h-auto lg:grid-cols-[minmax(300px,360px)_minmax(0,1fr)]">
      <aside
        aria-label="Kitob qidirish"
        className="flex min-h-0 min-w-0 flex-col gap-3.5 overflow-hidden rounded-[14px] border border-[#dfe2e7] bg-white p-4 max-lg:order-2"
      >
        <SkladSidebarHeader
          data={data}
          isFetching={isFetching}
          onRefresh={() => void refetch()}
        />

        <label className="relative block">
          <span className="sr-only">Kitob qidirish</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#8a93a1]" />
          <input
            type="search"
            value={query}
            placeholder="Nomi, kodi, ISBN yoki joyi (B-2-1)"
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && filteredBooks[0]) {
                selectAndFocus(filteredBooks[0], true);
              }
            }}
            className="h-10 w-full rounded-[10px] border border-[#dfe2e7] bg-white pl-9 pr-3 text-[14px] text-[#101318] outline-none placeholder:text-[#8a93a1] focus-visible:border-[#ef5a29] focus-visible:ring-2 focus-visible:ring-[#ef5a29]/20"
          />
        </label>

        <SkladGroupFilter
          groups={groups}
          totalCount={books.length}
          activeGroup={activeGroup}
          onSelect={selectGroup}
        />

        <SkladBookList
          title={activeGroup ?? "Kitoblar"}
          books={filteredBooks}
          selectedId={selectedId}
          selectedItemRef={selectedItemRef}
          isPending={isPending}
          isError={Boolean(error) && !data}
          onRetry={() => void refetch()}
          onSelect={(book) => selectAndFocus(book)}
        />

        <p className="text-[11px] leading-4 text-[#8a93a1]">
          {data
            ? `Joylashuv guruh (nashriyot) bo‘yicha avtomatik hisoblangan. Oxirgi yangilanish: ${timeFormatter.format(new Date(data.syncedAt))}${error ? " · yangilashda xato" : " · har daqiqada yangilanadi"}.`
            : "Faqat o‘qish rejimi: MoySklad’dagi ma’lumot o‘zgartirilmaydi."}
        </p>
      </aside>

      <WarehouseScene
        books={books}
        selectedId={selected?.id ?? null}
        matchingIds={matchingIds}
        filterActive={filterActive}
        focusRequest={focusRequest}
        onSelect={setSelectedId}
        overlay={
          selected && (
            <SelectedBookCard
              key={selected.id}
              book={selected}
              onFocus={() => setFocusRequest((request) => request + 1)}
              onClear={() => setSelectedId(null)}
            />
          )
        }
      />
    </div>
  );
}
