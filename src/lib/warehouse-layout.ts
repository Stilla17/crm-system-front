import type { WarehouseBook } from "src/types/warehouse.type";

/**
 * Stilajlar orasidagi masofa va xona maydoni shuncha marta kattalashtirilgan
 * (asl chizma 9,2 × 10,5 m). Stilajlarning o'zi (uzunligi, chuqurligi) va
 * o'zaro joylashuvi o'zgarmaydi — faqat oralar kengayadi.
 */
export const LAYOUT_SCALE = 1.5;
/** Ombor xonasi o'lchamlari (metr). */
export const ROOM_W = 9.2 * LAYOUT_SCALE;
export const ROOM_D = 10.5 * LAYOUT_SCALE;
export const ROOM_H = 3.2;
/** Stilajdagi polkalar soni, balandligi va chuqurligi. */
export const LEVELS = 5;
export const SHELF_H = 2.5;
export const DEPTH = 0.6;
export const STEP = 0.48;
export const BASE = 0.12;
export const BOX_H = 0.34;

export type Rack = {
  code: string;
  orientation: "H" | "V";
  x: number;
  z: number;
  length: number;
  frontDirection: 1 | -1;
  sectionCount: number;
  sectionWidths: number[];
  sectionCenters: number[];
  sectionBoundaries: number[];
};

export type Cell = {
  rack: Rack;
  section: number;
  level: number;
  code: string;
  localX: number;
  deckY: number;
  sectionWidth: number;
};

export type PlacedBook = WarehouseBook & {
  cell: Cell;
  slotIndex: number;
  slotCount: number;
};

type RackInput = Pick<
  Rack,
  "code" | "orientation" | "x" | "z" | "length" | "frontDirection"
> & { sectionWidths?: number[] };

const split = (length: number, parts: number) =>
  Array.from({ length: parts }, () => length / parts);

/** Asl chizmadagi joylashuv (markaz koordinatalari); pastda LAYOUT_SCALE ga ko'paytiriladi. */
const baseRackInput: RackInput[] = [
  { code: "A", orientation: "H", x: 5.45, z: 0.63, length: 5.35, frontDirection: 1, sectionWidths: split(5.35, 2) },
  { code: "B", orientation: "V", x: 8.71, z: 4.55, length: 8.57, frontDirection: 1, sectionWidths: split(8.57, 3) },
  { code: "C", orientation: "V", x: 7.3, z: 5.02, length: 5.39, frontDirection: 1, sectionWidths: [5.39] },
  { code: "D", orientation: "H", x: 4.2, z: 10, length: 5.6, frontDirection: -1, sectionWidths: split(5.6, 4) },
  { code: "E", orientation: "V", x: 0.46, z: 5.83, length: 8.56, frontDirection: -1, sectionWidths: [...split(2.86, 3), 1.9, 1.9, 1.9] },
  { code: "F", orientation: "H", x: 3.8, z: 4.7, length: 4.95, frontDirection: -1 },
  { code: "G", orientation: "H", x: 3.8, z: 6.2, length: 4.95, frontDirection: -1, sectionWidths: split(4.95, 3) },
  { code: "H", orientation: "H", x: 3.8, z: 7.7, length: 4.93, frontDirection: -1, sectionWidths: split(4.93, 3) },
];

const rackInput: RackInput[] = baseRackInput.map((rack) => ({
  ...rack,
  x: rack.x * LAYOUT_SCALE,
  z: rack.z * LAYOUT_SCALE,
}));

export const racks: Rack[] = rackInput.map((rack) => {
  const sectionWidths =
    rack.sectionWidths ??
    split(rack.length, Math.max(1, Math.round(rack.length / 2)));
  let boundary = -rack.length / 2;
  const sectionBoundaries = [boundary];
  const sectionCenters = sectionWidths.map((width) => {
    const center = boundary + width / 2;
    boundary += width;
    sectionBoundaries.push(boundary);
    return center;
  });

  return {
    ...rack,
    sectionCount: sectionWidths.length,
    sectionWidths,
    sectionCenters,
    sectionBoundaries,
  };
});

/** Joylashtirish tartibida: stilaj → seksiya → polka (pastdan). */
export const cells: Cell[] = racks.flatMap((rack) =>
  rack.sectionWidths.flatMap((sectionWidth, section) =>
    Array.from({ length: LEVELS }, (_, level) => ({
      rack,
      section,
      level,
      code: `${rack.code}-${section + 1}-${level + 1}`,
      localX: rack.sectionCenters[section],
      deckY: BASE + level * STEP,
      sectionWidth,
    })),
  ),
);

const formatMeters = (value: number) =>
  `${value.toFixed(2).replace(/0$/, "").replace(".", ",")} m`;
export const ROOM_W_LABEL = formatMeters(ROOM_W);
export const ROOM_D_LABEL = formatMeters(ROOM_D);
export const ROOM_LABEL = `${ROOM_W_LABEL.replace(" m", "")} × ${ROOM_D_LABEL}`;

const collator = new Intl.Collator("uz", { sensitivity: "base", numeric: true });

/**
 * Kitoblarni guruh (nashriyot), so'ng nom bo'yicha tartiblab, katakchalarga
 * KETMA-KET bo'laklab joylaydi: bitta guruh yonma-yon katakchalarda turadi.
 * (Avvalgi `index % cells.length` usuli har bir guruhni butun omborga
 * sochib yuborardi.)
 */
export function placeBooks(books: WarehouseBook[]): PlacedBook[] {
  if (books.length === 0) return [];

  const sorted = [...books].sort(
    (a, b) => collator.compare(a.group, b.group) || collator.compare(a.name, b.name),
  );
  const cellIndexes = sorted.map((_, index) =>
    Math.floor((index * cells.length) / sorted.length),
  );
  const cellCounts = new Map<number, number>();
  cellIndexes.forEach((cellIndex) =>
    cellCounts.set(cellIndex, (cellCounts.get(cellIndex) ?? 0) + 1),
  );
  const nextSlot = new Map<number, number>();

  return sorted.map((book, index) => {
    const cellIndex = cellIndexes[index];
    const slotIndex = nextSlot.get(cellIndex) ?? 0;
    nextSlot.set(cellIndex, slotIndex + 1);
    return {
      ...book,
      cell: cells[cellIndex],
      slotIndex,
      slotCount: cellCounts.get(cellIndex) ?? 1,
    };
  });
}

const normalize = (value: string) =>
  value.toLocaleLowerCase("uz").replace(/[«»’‘`´ʻʼ]/g, "'");
const compact = (value: string) =>
  normalize(value).replace(/[^\p{L}\p{N}]/gu, "");

type BookSearchKeys = {
  name: string;
  sku: string;
  cell: string;
  isbns: string[];
};

/** Kitobning normallashtirilgan qidiruv kalitlari bir marta hisoblanadi. */
const searchKeysCache = new WeakMap<PlacedBook, BookSearchKeys>();

const getSearchKeys = (book: PlacedBook): BookSearchKeys => {
  let keys = searchKeysCache.get(book);
  if (!keys) {
    keys = {
      name: normalize(book.name),
      sku: normalize(book.sku),
      cell: compact(book.cell.code),
      isbns: book.isbn.map(compact),
    };
    searchKeysCache.set(book, keys);
  }
  return keys;
};

/**
 * Nom, kod, ISBN yoki katakcha kodi (masalan "b21", "B-2-1") bo'yicha
 * qidiruv. So'rov bir marta normallashtiriladi, kitob kalitlari keshlanadi.
 */
export function createBookMatcher(query: string): (book: PlacedBook) => boolean {
  const normalizedQuery = normalize(query).trim();
  if (!normalizedQuery) return () => true;

  const compactQuery = compact(query);
  return (book) => {
    const keys = getSearchKeys(book);
    return (
      keys.name.includes(normalizedQuery) ||
      keys.sku.includes(normalizedQuery) ||
      (compactQuery.length > 0 &&
        (keys.cell.startsWith(compactQuery) ||
          keys.isbns.some((isbn) => isbn.includes(compactQuery))))
    );
  };
}
