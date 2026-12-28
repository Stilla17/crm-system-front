import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createCounterparty,
  deleteCounterparty,
  getCounterparties,
  getCounterparty,
  getCounterpartyDocument,
  getCounterpartyDocuments,
  getCounterpartyGroups,
  syncCounterparties,
  updateCounterparty,
  updateDocumentPositions,
} from "src/service/counterparty.service";
import type { CounterpartiesParams } from "src/types/counterparty.type";
import type {
  CounterpartyDocumentsParams,
  CounterpartyDocumentType,
} from "src/types/counterparty-document.type";

const COUNTERPARTIES_KEY = ["counterparties"] as const;

export const useCounterparties = (params: CounterpartiesParams) =>
  useQuery({
    queryKey: [...COUNTERPARTIES_KEY, params],
    queryFn: () => getCounterparties(params),
    placeholderData: keepPreviousData,
  });

/** Otdellar kam o‘zgaradi — 10 daqiqa yangi hisoblanadi. */
export const useCounterpartyGroups = () =>
  useQuery({
    queryKey: [...COUNTERPARTIES_KEY, "groups"],
    queryFn: getCounterpartyGroups,
    staleTime: 10 * 60 * 1000,
  });

export const useCounterparty = (id: string) =>
  useQuery({
    queryKey: [...COUNTERPARTIES_KEY, "detail", id],
    queryFn: () => getCounterparty(id),
  });

export const useCounterpartyDocuments = (
  id: string,
  params: CounterpartyDocumentsParams,
) =>
  useQuery({
    queryKey: [...COUNTERPARTIES_KEY, "documents", id, params],
    queryFn: () => getCounterpartyDocuments(id, params),
    placeholderData: keepPreviousData,
  });

export const useCounterpartyDocument = (
  id: string,
  type: CounterpartyDocumentType,
  documentId: string,
) =>
  useQuery({
    queryKey: [...COUNTERPARTIES_KEY, "document", id, type, documentId],
    queryFn: () => getCounterpartyDocument(id, type, documentId),
  });

const useInvalidatingMutation = <TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: COUNTERPARTIES_KEY }),
  });
};

export const useCreateCounterparty = () =>
  useInvalidatingMutation(createCounterparty);

/**
 * Otgruzka tovarlarini o'zgartirish. Summa o'zgargani uchun mijoz balansi va
 * hujjatlar ro'yxati ham qayta yuklanadi.
 */
export const useUpdateDocumentPositions = () =>
  useInvalidatingMutation(updateDocumentPositions);

export const useUpdateCounterparty = () =>
  useInvalidatingMutation(updateCounterparty);

export const useDeleteCounterparty = () =>
  useInvalidatingMutation(deleteCounterparty);

export const useSyncCounterparties = () =>
  useInvalidatingMutation(syncCounterparties);
