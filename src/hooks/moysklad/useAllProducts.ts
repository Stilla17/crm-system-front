import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  AllProductsParams,
  getAllProducts,
} from "src/service/moysklad.service";

export const useAllProducts = (params: AllProductsParams, enabled = true) =>
  useQuery({
    queryKey: ["moysklad", "all-products", params],
    queryFn: () => getAllProducts(params),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
