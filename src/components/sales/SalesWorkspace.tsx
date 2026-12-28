"use client";

import { useSalesCompanyId } from "src/hooks/companies/useSalesCompanyId";
import AllProductsTable from "src/components/sales/AllProductsTable";
import { SalesPlanTable } from "src/components/sales/SalesPlanTable";
import { WholesaleCustomersTable } from "src/components/sales/WholesaleCustomersTable";
import { useUrlTab } from "src/hooks/useUrlTab";

type SalesTab = "wholesale" | "branches" | "allProducts";

const tabs: { id: SalesTab; label: string }[] = [
  { id: "wholesale", label: "Optom mijozlar" },
  { id: "branches", label: "Filiallar" },
  { id: "allProducts", label: "Umumiy maxsulotlar ABC" },
];

const tabIds = tabs.map((tab) => tab.id);

export function SalesWorkspace() {
  const [activeTab, setActiveTab] = useUrlTab<SalesTab>(tabIds, "branches");
  const { companyId } = useSalesCompanyId();
  const isAllCompanies = !companyId;
  const getTabLabel = (tab: (typeof tabs)[number]) =>
    tab.id === "branches" && isAllCompanies ? "Firmalar" : tab.label;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Sotuv bo‘limi"
        className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-[#dfe2e7] bg-white p-1"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`sales-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls="sales-view-panel"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-10 whitespace-nowrap rounded-lg px-4 text-sm font-medium transition ${
              activeTab === tab.id
                ? "bg-[#42282e] text-white shadow-sm"
                : "text-[#687385] hover:bg-[#f5f6f8] hover:text-[#20242a]"
            }`}
          >
            {getTabLabel(tab)}
          </button>
        ))}
      </div>

      <div
        id="sales-view-panel"
        role="tabpanel"
        aria-labelledby={`sales-tab-${activeTab}`}
        className="outline-none"
      >
        {activeTab === "wholesale" && <WholesaleCustomersTable />}

        {activeTab === "branches" && <SalesPlanTable />}

        {activeTab === "allProducts" && (
          // Firma almashganda filtrlar va sahifa qaytadan boshlanadi.
          <AllProductsTable key={companyId ?? "all"} />
        )}
      </div>
    </div>
  );
}
