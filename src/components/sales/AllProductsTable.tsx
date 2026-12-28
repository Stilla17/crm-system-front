"use client";

import { LoaderCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSalesCompanyId } from "src/hooks/companies/useSalesCompanyId";
import { useAllProducts } from "src/hooks/moysklad/useAllProducts";
import { getMoyskladSalesType } from "src/lib/moysklad";
import {
  ProductsFilters,
  type ProductsFilterValues,
} from "src/components/sales/shared/ProductsFilters";
import {
  ProductsTable,
  type ProductsTableRow,
} from "src/components/sales/shared/ProductsTable";
import {
  ALL_GENRES,
  PRODUCTS_PAGE_LIMIT,
  toGenreParam,
} from "src/components/sales/shared/sales-constants";
import { StatCards } from "src/components/sales/shared/StatCards";
import { useProductEditing } from "src/components/sales/products/useProductEditing";
import { TablePaginationFooter } from "src/components/sales/shared/TablePaginationFooter";

const DEFAULT_FILTERS: ProductsFilterValues = {
  filter: "all",
  abcFilter: "all",
  genre: ALL_GENRES,
  sort: "stock_desc",
  staleDays: 90,
};

export default function AllProductsTable() {
  const searchParams = useSearchParams();
  const salesType = getMoyskladSalesType(searchParams.get("type"));
  const { companyId, isReady } = useSalesCompanyId();

  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const productEditing = useProductEditing();

  const { data, isLoading, isFetching, isError } = useAllProducts(
    {
      companyId,
    search: search || undefined,
    sort: filters.sort,
    filter: filters.filter,
    abcClass: filters.abcFilter === "all" ? undefined : filters.abcFilter,
    genre: toGenreParam(filters.genre),
    staleDays: filters.staleDays,
    type: salesType,
      page,
      limit: PRODUCTS_PAGE_LIMIT,
    },
    isReady,
  );

  const rows: ProductsTableRow[] = (data?.items ?? []).map((product) => ({
    ...product,
    rowKey: `${product.branch.id}:${product.id}`,
    branchName: product.branch.name,
    hideReceived: product.branch.isPublisher === true,
    // Filiallar tahlili faqat do'konlar uchun mavjud.
    analysisBranchId:
      product.branch.entityType === "organization"
        ? undefined
        : product.branch.id,
  }));

  return (
    <div className="mt-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-[#20242a]">
            Umumiy mahsulotlar ABC
          </h2>
          <p className="mt-1 text-sm text-[#747d89]">
            {companyId
              ? "Tanlangan firma filiallaridagi mahsulotlar va ularning filial bo‘yicha ABC toifasi"
              : "Barcha faol filiallardagi mahsulotlar va ularning filial bo‘yicha ABC toifasi"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isFetching && !isLoading && (
            <span className="inline-flex items-center gap-2 rounded-lg bg-[#e4f2ed] px-3 py-2 text-xs text-[#3f7c69]">
              <LoaderCircle className="size-3.5 animate-spin" />
              Yangilanmoqda...
            </span>
          )}
          {productEditing.createButton}
        </div>
      </div>

      <StatCards
        items={[
          { label: "Filiallar", value: data?.summary.branchCount },
          { label: "Mahsulotlar", value: data?.summary.productCount },
          { label: "Jami mavjud qoldiq", value: data?.summary.totalAvailable },
        ]}
      />

      <section className="overflow-hidden rounded-[18px] border border-[#dfe2e7] bg-white">
        <ProductsFilters
          search={search}
          values={filters}
          showStaleDays={false}
          genres={data?.genres}
          onSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onChange={(changes) => {
            setFilters((current) => ({ ...current, ...changes }));
            setPage(1);
          }}
        />

        <ProductsTable
          rows={rows}
          salesMonths={data?.salesMonths}
          // Faqat nashriyotlar ko'rinsa ustun umuman kerak emas.
          showReceived={!(rows.length > 0 && rows.every((row) => row.hideReceived))}
          showIndex
          showBranch
          startIndex={(page - 1) * PRODUCTS_PAGE_LIMIT + 1}
          isLoading={isLoading}
          isError={isError || (!isLoading && !data)}
          onEdit={productEditing.onEdit}
          onArchive={productEditing.onArchive}
        />

        <TablePaginationFooter
          page={page}
          totalPages={data?.pagination.totalPages ?? 0}
          total={data?.pagination.total ?? 0}
          onPageChange={setPage}
        />
      </section>

      {productEditing.dialogs}
    </div>
  );
}
