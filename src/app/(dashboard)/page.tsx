import { HomeMetrics } from "src/components/home/HomeMetrics";
import { UzbekistanMap } from "src/components/regions/UzbekistanMap";
import { SalesPlanTable } from "src/components/sales/SalesPlanTable";

export default function Home() {
  return (
    <div className="px-6 pb-6">
      <HomeMetrics />
      <div className="mt-6 ">
        {/* <UzbekistanMap /> */}
        <SalesPlanTable />
      </div>
    </div>
  );
}
