import { HomeMetrics } from "src/components/home/HomeMetrics";
import { HomeSalesCharts } from "src/components/home/HomeSalesCharts";
import { UzbekistanMap } from "src/components/regions/UzbekistanMap";
import { SalesPlanTable } from "src/components/sales/SalesPlanTable";

export default function Home() {
  return (
    <div className="px-6 pb-6">
      <HomeMetrics />
      <HomeSalesCharts />
      <div className="mt-6 ">
        {/* <UzbekistanMap /> */}
        <SalesPlanTable />
      </div>
    </div>
  );
}
