import Header from "../inventory/header";
import { GlassesTable } from "@/components/inventory/glasses-table";

export function ShopDashboard() {
  return (
    <div className="w-full">
      <Header />
      <div className="mt-8">
        <GlassesTable />
      </div>
    </div>
  )
}
