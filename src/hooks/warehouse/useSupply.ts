import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createSupply,
  getSupplyOrganizations,
  searchSupplyAgents,
  searchSupplyProducts,
} from "src/service/warehouse.service";

const SUPPLY_KEY = ["moysklad", "warehouse", "supplies"] as const;

/** Tashkilotlar kam o'zgaradi — 10 daqiqa yangi hisoblanadi. */
export const useSupplyOrganizations = (enabled: boolean) =>
  useQuery({
    queryKey: [...SUPPLY_KEY, "organizations"],
    queryFn: getSupplyOrganizations,
    staleTime: 10 * 60 * 1000,
    enabled,
  });

export const useSupplyAgents = (search: string, enabled: boolean) =>
  useQuery({
    queryKey: [...SUPPLY_KEY, "agents", search.trim()],
    queryFn: () => searchSupplyAgents(search),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    enabled,
  });

/** Kamida 2 belgi yozilganda qidiradi. */
export const useSupplyProducts = (search: string) =>
  useQuery({
    queryKey: [...SUPPLY_KEY, "products", search.trim()],
    queryFn: () => searchSupplyProducts(search),
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
    enabled: search.trim().length >= 2,
  });

/** Prixoddan keyin 3D ombor qoldig'i qayta yuklanadi. */
export const useCreateSupply = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSupply,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["moysklad", "warehouse", "books"],
      }),
  });
};
