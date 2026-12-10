import { useMutation, useQueryClient } from "@tanstack/react-query";
import { syncSalesRange } from "src/service/moysklad.service";

export const useSyncSalesRange = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ from, to }: { from: string; to: string }) =>
      syncSalesRange(from, to),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["moysklad", "branches"] }),
        queryClient.invalidateQueries({ queryKey: ["sales", "summary"] }),
      ]);
    },
  });
};
