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

/** Prixod (приёмка) formasi. */
export type SupplyOrganization = { id: string; name: string };
export type SupplyAgent = { id: string; name: string; inn?: string; phone?: string };
export type SupplyProduct = {
  id: string;
  name: string;
  sku?: string;
  group?: string;
  /** Oxirgi kirim narxi, so'm. */
  buyPrice?: number;
};
export type CreateSupplyValues = {
  organizationId: string;
  agentId: string;
  description?: string;
  positions: { productId: string; quantity: number; price: number }[];
};
export type CreatedSupply = {
  id: string;
  number: string;
  sum: number;
  applicable: boolean;
};
