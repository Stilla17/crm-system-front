/** Forma tanlovi (MoySklad janri yoki mahsulot guruhi/papkasi). */
export type ProductFormOption = {
  id: string;
  name: string;
};

export type ProductFormOptions = {
  genres: ProductFormOption[];
  /** To'liq yo'l bilan, masalan "Нашриётлар/Anorbooks". */
  folders: ProductFormOption[];
};

/** MoySklad'dagi mahsulotning CRM formasi tahrirlaydigan maydonlari. */
export type ProductDetails = {
  id: string;
  name: string;
  barcode: string | null;
  /** So'mda. */
  retailPrice: number | null;
  genreId: string | null;
  genreName: string | null;
  folderId: string | null;
  folderName: string | null;
  archived: boolean;
  /** MoySklad'da rasmi bor. */
  hasImage: boolean;
};

/**
 * API'ga yuboriladigan qiymatlar. Tahrirlashda faqat o'zgarganlari
 * yuboriladi; null — MoySklad'da qiymatni tozalash.
 */
export type ProductFormPayload = {
  name?: string;
  barcode?: string | null;
  retailPrice?: number | null;
  genreId?: string | null;
  folderId?: string | null;
};
