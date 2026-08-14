"use client";

import * as React from "react";
import { Package, Tag, AlertTriangle, DollarSign } from "lucide-react";

import { useInventory, getStockStatus } from "@/lib/inventory-store";
import StatCard from "@/components/global/statCard";
import { formatMoney } from "@/lib/utils";

/**
 * CategoryInventoryHeader
 * The stat-card row for a single-category product page (Frame, Sunglasses,
 * Spectacles) — same shape as the all-products Header, but every number is
 * scoped to just that category's items instead of the whole catalog.
 */
export function CategoryInventoryHeader({ category, label }) {
	const { items: allItems } = useInventory();
	const items = React.useMemo(
		() => allItems.filter((i) => i.category === category),
		[allItems, category]
	);

	const stats = React.useMemo(() => {
		const totalUnits = items.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
		const totalSold = items.reduce((sum, i) => sum + (Number(i.sold) || 0), 0);
		const prices = items.map((i) => Number(i.price) || 0).filter((p) => p > 0);
		const avgPrice = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
		const brandCount = new Set(items.map((i) => i.brand)).size;
		const stockValue = items.reduce((sum, i) => sum + (Number(i.stock) || 0) * (Number(i.price) || 0), 0);
		const lowStockCount = items.filter((i) => getStockStatus(i) !== "In stock").length;
		const outOfStockCount = items.filter((i) => getStockStatus(i) === "Out of stock").length;

		return { totalUnits, totalSold, avgPrice, brandCount, stockValue, lowStockCount, outOfStockCount };
	}, [items]);

	return (
		<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
			<StatCard
				icon={Package}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label={`${label} in stock`}
				sublabel={`${items.length} SKUs`}
				value={stats.totalUnits.toLocaleString()}
				trendColor="#2F6FE0"
				trendData={[10, 14, 12, 18, 15, 22, 19, stats.totalUnits || 1]}
				footerStats={[
					{ direction: "down", label: `${stats.outOfStockCount} out of stock` },
					{ direction: "up", label: `${stats.totalSold} sold total` },
				]}
			/>

			<StatCard
				icon={Tag}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="Average price"
				sublabel={`Across all ${label.toLowerCase()} SKUs`}
				value={formatMoney(stats.avgPrice, { decimals: 2 })}
				trendColor="#0F6E56"
				trendData={[14, 16, 15, 18, 17, 20, 19, 22]}
				footerStats={[{ direction: "up", label: `${stats.brandCount} brands` }]}
			/>

			<StatCard
				icon={AlertTriangle}
				iconColor="#C0392B"
				iconBg="#F8D7D5"
				cardBg="#FDF0EF"
				label="Stock alerts"
				sublabel="Low or out of stock"
				value={String(stats.lowStockCount)}
				trendColor="#C0392B"
				trendData={[6, 8, 5, 9, 7, 10, 8, stats.lowStockCount || 1]}
				footerStats={[{ direction: "down", label: `${stats.outOfStockCount} out of stock` }]}
			/>

			<StatCard
				icon={DollarSign}
				iconColor="#D9822B"
				iconBg="#FBDFC9"
				cardBg="#FDF1E7"
				label="Stock value"
				sublabel={`${label} on hand`}
				value={formatMoney(stats.stockValue)}
				trendColor="#D9822B"
				trendData={[4, 5, 5, 6, 6, 7, 7, 8]}
				footerStats={[]}
			/>
		</div>
	);
}
