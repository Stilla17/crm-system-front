import { api } from "src/lib/api";
import {
  AbcGroupCode,
  BranchAbcAnalysisResponse,
  BranchProductFilter,
  BranchProductsResponse,
  BranchProductSort,
  MoyskladBranch,
  MoyskladOrganization,
  MoyskladSalesType,
  ProductBranchAnalysisResponse,
  SalesSummaryResponse,
  AllProductsResponse,
  DailySalesItem,
} from "src/types/moysklad.type";

export type AllProductsParams = {
  /** Tanlangan firma; berilmasa barcha firmalar mahsulotlari. */
  companyId?: string;
  search?: string;
  sort?: BranchProductSort;
  filter?: BranchProductFilter;
  abcClass?: AbcGroupCode;
  /** MoySklad janri; "none" — janri kiritilmaganlar. */
  genre?: string;
  staleDays?: 30 | 60 | 90;
  type?: MoyskladSalesType;
  page?: number;
  limit?: number;
};

export type BranchProductsParams = {
  branchId: string;
  search?: string;
  sort?: BranchProductSort;
  filter?: BranchProductFilter;
  abcClass?: AbcGroupCode;
  /** MoySklad janri; "none" — janri kiritilmaganlar. */
  genre?: string;
  staleDays?: 30 | 60 | 90;
  type?: MoyskladSalesType;
  page?: number;
  limit?: number;
};

type SalesSummaryParams = {
  from: string;
  to: string;
};

export type SaveBranchPlanParams = {
  retailStoreId: string;
  month: string;
  amount: number;
};

export const getSalesSummary = async ({
  from,
  to,
}: SalesSummaryParams): Promise<SalesSummaryResponse> => {
  const response = await api.get<SalesSummaryResponse>("/sales/summary", {
    params: {
      from,
      to,
    },
  });

  return response.data;
};

export const getMoyskladBranches = async (
  from: string,
  to: string,
  type: MoyskladSalesType,
  companyId?: string,
): Promise<MoyskladBranch[]> => {
  const response = await api.get<MoyskladBranch[]>("/sales/branch-summary", {
    params: {
      from,
      to,
      type,
      companyId,
    },
  });

  return response.data;
};

/** Tanlangan davrdagi har bir kun savdosi (bo'sh kunlar 0 bilan). */
export const getDailySales = async (
  from: string,
  to: string,
  type: MoyskladSalesType,
  companyId?: string,
): Promise<DailySalesItem[]> => {
  const response = await api.get<DailySalesItem[]>("/sales/daily-summary", {
    params: { from, to, type, companyId },
  });

  return response.data;
};

export const getMoyskladOrganizations = async (): Promise<
  MoyskladOrganization[]
> => {
  const response = await api.get<MoyskladOrganization[]>(
    "/moysklad/organizations",
  );

  return response.data;
};

export const getBranchProducts = async ({
  branchId,
  ...params
}: BranchProductsParams): Promise<BranchProductsResponse> => {
  const response = await api.get<BranchProductsResponse>(
    `/sales/branches/${branchId}/products`,
    { params },
  );

  return response.data;
};

export const getBranchAbcAnalysis = async (
  branchId: string,
  type?: MoyskladSalesType,
): Promise<BranchAbcAnalysisResponse> => {
  const response = await api.get<BranchAbcAnalysisResponse>(
    `/sales/branches/${encodeURIComponent(branchId)}/abc-analysis`,
    { params: { type } },
  );

  return response.data;
};

export const getProductBranchAnalysis = async ({
  branchId,
  productId,
}: {
  branchId: string;
  productId: string;
}): Promise<ProductBranchAnalysisResponse> => {
  const response = await api.get<ProductBranchAnalysisResponse>(
    `/sales/branches/${encodeURIComponent(branchId)}/products/${encodeURIComponent(productId)}/analysis`,
  );

  return response.data;
};

export const saveBranchPlan = async ({
  retailStoreId,
  month,
  amount,
}: SaveBranchPlanParams) => {
  const response = await api.put(`/sales/branch-plans/${retailStoreId}`, {
    month,
    amount,
  });

  return response.data;
};

export const getAllProducts = async (
  params: AllProductsParams,
): Promise<AllProductsResponse> => {
  const response = await api.get<AllProductsResponse>("/sales/products", {
    params,
  });
  return response.data;
};

export type SyncSalesRangeResult = {
  from: string;
  to: string;
  retailStoreCount: number;
  organizationCount?: number;
  dailyRecordCount: number;
  syncedAt: string;
};

/** Tanlangan davr uchun kunlik savdo summalari va cheklar sonini MoySklad'dan yangilaydi. */
export const syncSalesRange = async (
  from: string,
  to: string,
): Promise<SyncSalesRangeResult> => {
  const response = await api.post<SyncSalesRangeResult>(
    "/moysklad-sync/range",
    { from, to, totalsOnly: true },
    // Butun davr bo'yicha sync bir necha daqiqa davom etishi mumkin.
    { timeout: 10 * 60 * 1000 },
  );

  return response.data;
};
