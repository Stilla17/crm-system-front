import { racks, type PlacedBook } from "src/lib/warehouse-layout";

/** Ro'yxatda bir vaqtda ko'rsatiladigan qatorlar (qolgani qidiruv bilan topiladi). */
export const LIST_LIMIT = 300;

/** Ombordagi jami seksiyalar (stilajlar o'zgarmas). */
export const SECTION_COUNT = racks.reduce(
  (total, rack) => total + rack.sectionCount,
  0,
);

export const numberFormatter = new Intl.NumberFormat("uz-UZ");

export const timeFormatter = new Intl.DateTimeFormat("uz-UZ", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** 1.25 -> "1,25" */
export const formatHeight = (value: number) =>
  value.toFixed(2).replace(".", ",");

const nameCollator = new Intl.Collator("uz", { numeric: true });

/** Nom bo'yicha tartiblangan nusxa (asl massiv o'zgarmaydi). */
export const sortBooksByName = (books: PlacedBook[]) =>
  [...books].sort((left, right) => nameCollator.compare(left.name, right.name));

export type BookGroup = { name: string; count: number };

/** Guruhlar (nashriyotlar) va ulardagi kitoblar soni, nom bo'yicha. */
export const getBookGroups = (books: PlacedBook[]): BookGroup[] => {
  const counts = new Map<string, number>();
  books.forEach((book) =>
    counts.set(book.group, (counts.get(book.group) ?? 0) + 1),
  );
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((left, right) => nameCollator.compare(left.name, right.name));
};
