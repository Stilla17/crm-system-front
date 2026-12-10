import { api } from "src/lib/api";
import type { WarehouseSnapshot } from "src/types/warehouse.type";

export const getWarehouseBooks = async (): Promise<WarehouseSnapshot> => {
  const response = await api.get<WarehouseSnapshot>(
    "/moysklad/warehouse/books",
  );

  return response.data;
};

/** Muqova backend orqali olinadi: MoySklad tokeni brauzerga chiqmaydi. */
export const getWarehouseBookCoverUrl = (productId: string) =>
  `${api.defaults.baseURL ?? "/api/backend"}/moysklad/warehouse/books/${encodeURIComponent(productId)}/cover`;
