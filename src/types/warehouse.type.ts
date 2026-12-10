/** Backend: GET /moysklad/warehouse/books */
export type WarehouseBook = {
  id: string;
  name: string;
  sku: string;
  quantity: number;
  /** Tovar guruhi (odatda nashriyot). */
  group: string;
  isbn: string[];
  hasImage: boolean;
};

export type WarehouseSnapshot = {
  store: { id: string; name: string };
  totalProducts: number;
  totalQuantity: number;
  syncedAt: string;
  products: WarehouseBook[];
};
