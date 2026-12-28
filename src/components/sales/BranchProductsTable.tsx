"use client";

import { ArrowLeft, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { BranchAbcAnalysis } from "src/components/sales/BranchAbcAnalysis";
import { useProductEditing } from "src/components/sales/products/useProductEditing";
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
  parseStaleDays,
  PRODUCTS_PAGE_LIMIT,
  toGenreParam,
} from "src/components/sales/shared/sales-constants";
import { StatCards } from "src/components/sales/shared/StatCards";
import { TablePaginationFooter } from "src/components/sales/shared/TablePaginationFooter";
import { useSalesCompanyId } from "src/hooks/companies/useSalesCompanyId";
import { useBranchProducts } from "src/hooks/moysklad/useBranchProducts";
import { useMoyskladBranches } from "src/hooks/moysklad/useMoyskladBranches";
import { getBranchSlug } from "src/lib/branch-slug";
import { getDefaultDates } from "src/lib/employee-profile-formatters";
import { formatDate } from "src/lib/formatters";
import { getMoyskladSalesType } from "src/lib/moysklad";
import type {
  BranchProductAbcFilter,
  BranchProductFilter,
  BranchProductSort,
} from "src/types/moysklad.type";

/** Filial sahifasining URL'dagi filtr parametrlari (orqaga qaytishda tozalanadi). */
const PRODUCT_QUERY_KEYS = [
  "search",
  "sort",
  "filter",
  "abcClass",
  "genre",
  "staleDays",
  "page",
] as const;

/** ProductsFilters qiymatlari -> URL parametrlari. */
const FILTER_QUERY_KEYS: Record<keyof ProductsFilterValues, string> = {
  filter: "filter",
  abcFilter: "abcClass",
  genre: "genre",
  sort: "sort",
  staleDays: "staleDays",
};

export function BranchProductsTable({ branchSlug }: { branchSlug: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const defaultDates = getDefaultDates();
  const from = searchParams.get("from") ?? defaultDates.from;
  const to = searchParams.get("to") ?? defaultDates.to;
  const salesType = getMoyskladSalesType(searchParams.get("type"));
  const { companyId, isReady } = useSalesCompanyId();
  const branchesQuery = useMoyskladBranches(
    from,
    to,
    salesType,
    companyId,
    isReady,
  );
  const branch = branchesQuery.data?.find(
    (item) =>
      item.hasProductDetails &&
      (getBranchSlug(item.name) === branchSlug || item.id === branchSlug),
  );
  const branchId = branch?.id ?? "";
  const canonicalBranchSlug = branch ? getBranchSlug(branch.name) : null;
  const currentQuery = searchParams.toString();

  useEffect(() => {
    if (!canonicalBranchSlug || canonicalBranchSlug === branchSlug) return;

    const canonicalPath = `/sales/branches/${canonicalBranchSlug}`;
    router.replace(
      currentQuery ? `${canonicalPath}?${currentQuery}` : canonicalPath,
      { scroll: false },
    );
  }, [branchSlug, canonicalBranchSlug, currentQuery, router]);

  const search = searchParams.get("search") ?? "";
  const filters: ProductsFilterValues = {
    sort: (searchParams.get("sort") ?? "stock_desc") as BranchProductSort,
    filter: (searchParams.get("filter") ?? "all") as BranchProductFilter,
    abcFilter: (searchParams.get("abcClass") ?? "all") as BranchProductAbcFilter,
    genre: searchParams.get("genre") || ALL_GENRES,
    staleDays: parseStaleDays(searchParams.get("staleDays")),
  };
  const page = Math.max(Number(searchParams.get("page") ?? 1) || 1, 1);

  const { data, isLoading, isFetching, isError } = useBranchProducts(
    {
      branchId,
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
    Boolean(branchId),
  );

  const productEditing = useProductEditing();

  const updateParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }

    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  // Nashriyotda "sotilmagan" filtri yashirin: URL'da qolib ketgan bo'lsa
  // ko'rinmas holda ro'yxatni cheklamasin.
  const hasHiddenStaleFilter =
    data?.isPublisher === true &&
    (filters.filter !== "all" || searchParams.has("staleDays"));

  useEffect(() => {
    if (!hasHiddenStaleFilter) return;

    const params = new URLSearchParams(currentQuery);
    params.delete("filter");
    params.delete("staleDays");
    params.delete("page");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }, [hasHiddenStaleFilter, currentQuery, pathname, router]);

  const backParams = new URLSearchParams(searchParams.toString());
  for (const key of PRODUCT_QUERY_KEYS) backParams.delete(key);
  const backQuery = backParams.toString();
  const backHref = backQuery ? `/sales?${backQuery}` : "/sales";

  // Tepadagi firma tanlovi almashsa sahifa shu filialda qoladi. Filial yangi
  // firmaga tegishli bo'lmasa, o'sha firmaning filiallar ro'yxatiga o'tiladi.
  const isBranchOutsideCompany =
    Boolean(companyId) &&
    branchesQuery.isSuccess &&
    !branchesQuery.isPlaceholderData &&
    !branch;

  useEffect(() => {
    if (!isBranchOutsideCompany) return;
    router.replace(backHref, { scroll: false });
  }, [isBranchOutsideCompany, backHref, router]);

  if (
    branchesQuery.isLoading ||
    isBranchOutsideCompany ||
    (branch && isLoading)
  ) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-[18px] border border-[#dfe2e7] bg-white text-sm text-[#747d89]">
        <LoaderCircle className="mr-2 size-4 animate-spin" />
        Mahsulotlar yuklanmoqda...
      </div>
    );
  }

  if (branchesQuery.isError || !branch) {
    return (
      <div className="rounded-[18px] border border-red-200 bg-white p-6 text-sm text-red-600">
        Bunday filial topilmadi.{" "}
        <Link
          href={backHref}
          className="font-medium text-[#607086] underline-offset-2 hover:text-[#e8622a] hover:underline"
        >
          Filiallarga qaytish
        </Link>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-[18px] border border-red-200 bg-white p-6 text-sm text-red-600">
        Mahsulotlarni olib bo‘lmadi. Avval filial mahsulotlari sync’ini ishga
        tushiring.
      </div>
    );
  }

  const isPublisher = data.isPublisher === true;
  const rows: ProductsTableRow[] = data.items.map((product) => ({
    ...product,
    rowKey: product.id,
    analysisBranchId: branchId,
  }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#607086] hover:text-[#e8622a]"
          >
            <ArrowLeft className="size-4" />
            Filiallarga qaytish
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-[#20242a]">
            {data.branch.name}
          </h1>
          <p className="mt-1 text-sm text-[#747d89]">
            {isPublisher
              ? "Nashriyot mahsulotlari va oxirgi tugagan oylardagi sotuv"
              : "Ombordagi mahsulotlar va oxirgi 90 kunlik sotuv holati"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {productEditing.createButton}
          <span className="rounded-lg bg-[#e4f2ed] px-3 py-2 text-xs text-[#3f7c69]">
            {isFetching
              ? "Yangilanmoqda..."
              : data.syncedAt
                ? `Sync: ${formatDate(data.syncedAt)}`
                : "Hali sync qilinmagan"}
          </span>
        </div>
      </div>

      <StatCards
        items={[
          { label: "Mahsulotlar", value: data.summary.productCount },
          { label: "Jami mavjud qoldiq", value: data.summary.totalAvailable },
          // Nashriyotda sotilmagan mahsulotlar ro'yxatga chiqmaydi: doim 0.
          ...(isPublisher
            ? []
            : [
                {
                  label: "90 kunda sotilmagan",
                  value: data.summary.noSales90DaysCount,
                },
              ]),
          {
            label: "Jami Summa",
            value: data.summary.totalRetailValue,
            suffix: "so‘m",
          },
        ]}
      />

      <BranchAbcAnalysis branchId={branchId} salesType={salesType} />

      <section className="overflow-hidden rounded-[18px] border border-[#dfe2e7] bg-white">
        <ProductsFilters
          search={search}
          values={filters}
          showStaleFilters={!isPublisher}
          genres={data.genres}
          onSearch={(value) => updateParams({ search: value || null, page: null })}
          onChange={(changes) =>
            updateParams({
              ...Object.fromEntries(
                Object.entries(changes).map(([key, value]) => [
                  FILTER_QUERY_KEYS[key as keyof ProductsFilterValues],
                  // "Hammasi" tanlovlari URL'da saqlanmaydi.
                  (key === "abcFilter" && value === "all") ||
                  (key === "genre" && value === ALL_GENRES)
                    ? null
                    : String(value),
                ]),
              ),
              page: null,
            })
          }
        />

        <ProductsTable
          rows={rows}
          salesMonths={data.salesMonths}
          showReceived={!isPublisher}
          showIndex
          startIndex={(page - 1) * PRODUCTS_PAGE_LIMIT + 1}
          onEdit={productEditing.onEdit}
          onArchive={productEditing.onArchive}
        />

        <TablePaginationFooter
          page={page}
          totalPages={data.pagination.totalPages}
          total={data.pagination.total}
          onPageChange={(nextPage) => updateParams({ page: String(nextPage) })}
        />
      </section>

      {productEditing.dialogs}
    </div>
  );
}
