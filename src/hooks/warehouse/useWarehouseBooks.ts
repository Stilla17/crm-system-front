import { useQuery } from "@tanstack/react-query";
import { getWarehouseBooks } from "src/service/warehouse.service";

/** Backend qoldiqni 1 daqiqa keshlaydi, shuning uchun tezroq so'rash foydasiz. */
const REFRESH_INTERVAL_MS = 60_000;

export const useWarehouseBooks = () => {
  return useQuery({
    queryKey: ["moysklad", "warehouse", "books"],
    queryFn: getWarehouseBooks,
    staleTime: REFRESH_INTERVAL_MS,
    refetchInterval: REFRESH_INTERVAL_MS,
    // Yashirin tabda MoySklad'ni bekorga so'ramaymiz.
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    retry: 1,
  });
};
