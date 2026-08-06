import { AudienceMix } from "@/components/audience-mix";
import { BrowserShare } from "@/components/browser-share";
import { OnlineNow } from "@/components/online-now";
import { TopCountries } from "@/components/top-countries";
import { TopPages } from "@/components/top-pages";
import { TopReferrers } from "@/components/top-referrers";
import { TrafficSourcesChart } from "@/components/traffic-sources-chart";
import { VisitorsChart } from "@/components/visitors-chart";
import { WebVitals } from "@/components/web-vitals";
import {
	inventoryPerformance,
	inventoryValue,
	purchaseChannels,
	stockByCategory,
	stockMovement,
	stockStatus,
	topProducts,
	topSuppliers,
	unitsDispensed,
} from "@/components/inventory-shared";

// Business 2 — Inventory Management. Same UI components as the Services
// dashboard, but every figure comes from inventory-shared.js, so the two are
// fully independent of each other.
export function InventoryDashboard() {
	return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* <VisitorsChart
                data={unitsDispensed}
                delta={12.8}
                description="Units dispensed in the last 12 months."
                label="Units" />
            <OnlineNow
                areas={stockStatus}
                delta={-4.2}
                label="items low or out of stock"
                tooltip="Below the configured reorder threshold."
                value="18" />
            <TopPages
                columnLabel="Product"
                description="Best moving products in the last 12 months."
                rows={topProducts}
                title="Top products"
                valueLabel="Units" />
            <TopCountries
                columnLabel="Category"
                description="Items currently held, by category."
                rows={stockByCategory}
                title="Stock by category"
                valueLabel="Items" />
            <TrafficSourcesChart
                description="How stock was procured in the last 12 months."
                rows={purchaseChannels}
                title="Purchases by channel" />
            <AudienceMix
                description="Where stock went in the last 12 months."
                segments={stockMovement}
                title="Stock movement" />
            <BrowserShare
                description="Share of inventory value by category."
                items={inventoryValue}
                title="Inventory value" />
            <TopReferrers
                columnLabel="Supplier"
                description="Suppliers providing the most stock."
                rows={topSuppliers}
                title="Top suppliers"
                valueLabel="Orders" />
            <WebVitals
                description="Operational averages across all stock lines."
                title="Inventory performance"
                vitals={inventoryPerformance} /> */}
        </div>
    );
}
