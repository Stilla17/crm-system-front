import { useQuery } from "@tanstack/react-query";
import { getMoyskladBranches } from "src/service/moysklad.service";
import { MoyskladSalesType } from "src/types/moysklad.type";

export const useMoyskladBranches = (
  from: string,
  to: string,
  type: MoyskladSalesType,
  companyId?: string,
  /** false bo'lsa so'rov yuborilmaydi (masalan, profil hali yuklanmagan). */
  enabled = true,
) => {
  return useQuery({
    queryKey: ["moysklad", "branches", from, to, type, companyId],
    queryFn: () => getMoyskladBranches(from, to, type, companyId),
    enabled: enabled && Boolean(from && to),

    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,

    retry: 1,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,

    placeholderData: (previousData) => previousData,
  });
};
