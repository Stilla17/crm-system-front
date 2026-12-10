import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  AllProductsParams,
  getAllProducts,
} from "src/service/moysklad.service";

export const useAllProducts = (params: AllProductsParams) =>
  useQuery({
    queryKey: ["moysklad", "all-products", params],
    queryFn: () => getAllProducts(params),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
