"use client";

import * as React from "react";

import { useInventory, getStockStatus } from "@/lib/inventory-store";
import StatCard, { StatCardDeck } from "@/components/global/statCard";
import { formatMoney } from "@/lib/utils";

/**
 * ShopHeader
 * The Shop dashboard's KPI deck — same StatCard design as the inner catalog
 * pages (Items, Batches, Defects…), so the dashboard reads as the same
 * product rather than its own one-off card style.
 */
export function ShopHeader() {
	const { items, batches } = useInventory();

	const stats = React.useMemo(() => {
		const totalUnits = items.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
		const totalVal = items.reduce(
			(sum, i) => sum + (Number(i.stock) || 0) * (Number(i.price) || 0),
			0
		);
		const totalSoldUnits = items.reduce((sum, i) => sum + (Number(i.sold) || 0), 0);
		const totalRevenue = items.reduce(
			(sum, i) => sum + (Number(i.sold) || 0) * (Number(i.price) || 0),
			0
		);
		const lowStockItems = items.filter((i) => getStockStatus(i) !== "In stock").length;
		const outOfStock = items.filter((i) => getStockStatus(i) === "Out of stock").length;
		const pendingBatches = batches.filter((b) => b.status !== "Received").length;

		return {
			totalUnits,
			totalVal,
			totalSoldUnits,
			totalRevenue,
			lowStockItems,
			outOfStock,
			pendingBatches,
		};
	}, [items, batches]);

	return (
		<StatCardDeck>
			<StatCard
				iconColor="#0F6E56"
				cardBg="#EAF7F2"
				label="Total valuation"
				sublabel="Stock on hand"
				value={formatMoney(stats.totalVal)}
				footerStats={[{ direction: "up", label: `${stats.totalUnits.toLocaleString()} units` }]}
			/>

			<StatCard
				iconColor="#2F6FE0"
				cardBg="#EEF4FD"
				label="Catalog products"
				sublabel="Frames, sunglasses & spectacles"
				value={items.length.toLocaleString()}
				footerStats={[
					{ direction: "up", label: `${batches.length} batches` },
					{ direction: "down", label: `${stats.pendingBatches} pending` },
				]}
			/>

			<StatCard
				iconColor="#D9822B"
				cardBg="#FDF1E7"
				label="Total sales"
				sublabel="Lifetime revenue"
				value={formatMoney(stats.totalRevenue)}
				footerStats={[{ direction: "up", label: `${stats.totalSoldUnits.toLocaleString()} units sold` }]}
			/>

			<StatCard
				iconColor="#C0392B"
				cardBg="#FDF0EF"
				label="Stock alerts"
				sublabel="Low or out of stock"
				value={String(stats.lowStockItems)}
				footerStats={[{ direction: "down", label: `${stats.outOfStock} out of stock` }]}
			/>
		</StatCardDeck>
	);
}

export default ShopHeader;
