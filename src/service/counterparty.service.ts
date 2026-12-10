import { api } from "src/lib/api";
import type {
  CounterpartiesParams,
  CounterpartiesResponse,
  CounterpartiesSyncResult,
  Counterparty,
  CounterpartyFormValues,
  CounterpartyGroup,
} from "src/types/counterparty.type";
import type {
  CounterpartyDocumentDetail,
  CounterpartyDocumentsParams,
  CounterpartyDocumentsResponse,
  CounterpartyDocumentType,
} from "src/types/counterparty-document.type";

export const getCounterparties = async (
  params: CounterpartiesParams,
): Promise<CounterpartiesResponse> => {
  const { data } = await api.get<CounterpartiesResponse>("/counterparties", {
    params: {
      ...params,
      search: params.search?.trim() || undefined,
    },
  });
  return data;
};

export const getCounterpartyGroups = async (): Promise<CounterpartyGroup[]> => {
  const { data } = await api.get<CounterpartyGroup[]>("/counterparties/groups");
  return data;
};

export const getCounterparty = async (id: string): Promise<Counterparty> => {
  const { data } = await api.get<Counterparty>(`/counterparties/${id}`);
  return data;
};

export const getCounterpartyDocuments = async (
  id: string,
  params: CounterpartyDocumentsParams,
): Promise<CounterpartyDocumentsResponse> => {
  const { data } = await api.get<CounterpartyDocumentsResponse>(
    `/counterparties/${id}/documents`,
    { params },
  );
  return data;
};

export const getCounterpartyDocument = async (
  id: string,
  type: CounterpartyDocumentType,
  documentId: string,
): Promise<CounterpartyDocumentDetail> => {
  const { data } = await api.get<CounterpartyDocumentDetail>(
    `/counterparties/${id}/documents/${type}/${documentId}`,
  );
  return data;
};

export const createCounterparty = async (
  values: CounterpartyFormValues,
): Promise<Counterparty> => {
  const { data } = await api.post<Counterparty>("/counterparties", values);
  return data;
};

export const updateCounterparty = async ({
  id,
  values,
}: {
  id: string;
  values: Partial<CounterpartyFormValues>;
}): Promise<Counterparty> => {
  const { data } = await api.patch<Counterparty>(
    `/counterparties/${id}`,
    values,
  );
  return data;
};

/** MoySklad'da arxivlanadi (hujjatlari saqlanib qoladi). */
export const deleteCounterparty = async (id: string) => {
  const { data } = await api.delete<{ success: true }>(`/counterparties/${id}`);
  return data;
};

export const syncCounterparties =
  async (): Promise<CounterpartiesSyncResult> => {
    const { data } = await api.post<CounterpartiesSyncResult>(
      "/counterparties/sync",
    );
    return data;
  };
