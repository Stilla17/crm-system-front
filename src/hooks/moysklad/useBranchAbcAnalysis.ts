import { useQuery } from "@tanstack/react-query";
import { getBranchAbcAnalysis } from "src/service/moysklad.service";
import type { MoyskladSalesType } from "src/types/moysklad.type";

export const useBranchAbcAnalysis = (
  branchId: string,
  type: MoyskladSalesType = "all",
  enabled = true,
) =>
  useQuery({
    queryKey: ["moysklad", "branch-abc-analysis", branchId, type],
    queryFn: () => getBranchAbcAnalysis(branchId, type),
    enabled: enabled && Boolean(branchId),
    staleTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
