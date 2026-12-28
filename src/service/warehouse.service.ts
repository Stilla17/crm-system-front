import { api } from "src/lib/api";
import type {
  CreatedSupply,
  CreateSupplyValues,
  SupplyAgent,
  SupplyOrganization,
  SupplyProduct,
  WarehouseSnapshot,
} from "src/types/warehouse.type";

export const getWarehouseBooks = async (): Promise<WarehouseSnapshot> => {
  const response = await api.get<WarehouseSnapshot>(
    "/moysklad/warehouse/books",
  );

  return response.data;
};

/** Muqova backend orqali olinadi: MoySklad tokeni brauzerga chiqmaydi. */
export const getWarehouseBookCoverUrl = (productId: string) =>
  `${api.defaults.baseURL ?? "/api/backend"}/moysklad/warehouse/books/${encodeURIComponent(productId)}/cover`;

export const getSupplyOrganizations = async (): Promise<SupplyOrganization[]> =>
  (await api.get<SupplyOrganization[]>("/moysklad/warehouse/supplies/organizations"))
    .data;

export const searchSupplyAgents = async (search: string): Promise<SupplyAgent[]> =>
  (
    await api.get<SupplyAgent[]>("/moysklad/warehouse/supplies/agents", {
      params: { search: search.trim() || undefined },
    })
  ).data;

export const searchSupplyProducts = async (
  search: string,
): Promise<SupplyProduct[]> =>
  (
    await api.get<SupplyProduct[]>("/moysklad/warehouse/supplies/products", {
      params: { search: search.trim() },
    })
  ).data;

/** Kelgan kitoblar MoySklad'da приёмка sifatida (o'tkazilgan holda) yaratiladi. */
export const createSupply = async (
  values: CreateSupplyValues,
): Promise<CreatedSupply> =>
  (await api.post<CreatedSupply>("/moysklad/warehouse/supplies", values)).data;
