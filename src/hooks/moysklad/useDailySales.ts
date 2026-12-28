import { useQuery } from "@tanstack/react-query";
import { getDailySales } from "src/service/moysklad.service";
import type { MoyskladSalesType } from "src/types/moysklad.type";

export const useDailySales = (
  from: string,
  to: string,
  type: MoyskladSalesType,
  companyId?: string,
  /** false bo'lsa so'rov yuborilmaydi (masalan, nashriyot tanlanmagan). */
  enabled = true,
) => {
  return useQuery({
    queryKey: ["moysklad", "daily-sales", from, to, type, companyId],
    queryFn: () => getDailySales(from, to, type, companyId),
    enabled: enabled && Boolean(from && to),

    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,

    retry: 1,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,

    placeholderData: (previousData) => previousData,
  });
};
