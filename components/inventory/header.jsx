"use client";

import * as React from "react";
import { Glasses, Eye, Tag, AlertTriangle } from "lucide-react";

import { useInventory, getStockStatus } from "@/lib/inventory-store";
import StatCard from "@/components/global/statCard";
import { formatMoney } from "@/lib/utils";

const isFrame = (item) => item.category === "Frame" || item.category === "Sunglasses";
const isLens = (item) => item.category === "Lens" || item.category === "Contact lens";

function Header() {
	const { items } = useInventory();

	const stats = React.useMemo(() => {
		const frameUnits = items.filter(isFrame).reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
		const lensUnits = items.filter(isLens).reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
		const totalUnits = items.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
		const totalSold = items.reduce((sum, i) => sum + (Number(i.sold) || 0), 0);
		const prices = items.map((i) => Number(i.price) || 0).filter((p) => p > 0);
		const avgPrice = prices.length ? prices.reduce((a, b) => a + b, 0) / prices.length : 0;
		const minPrice = prices.length ? Math.min(...prices) : 0;
		const maxPrice = prices.length ? Math.max(...prices) : 0;
		const brandCount = new Set(items.map((i) => i.brand)).size;
		const stockValue = items.reduce((sum, i) => sum + (Number(i.stock) || 0) * (Number(i.price) || 0), 0);
		const lowStockCount = items.filter((i) => getStockStatus(i) !== "In stock").length;
		const outOfStockCount = items.filter((i) => getStockStatus(i) === "Out of stock").length;

		return {
			frameUnits,
			lensUnits,
			totalUnits,
			totalSold,
			avgPrice,
			minPrice,
			maxPrice,
			brandCount,
			stockValue,
			lowStockCount,
			outOfStockCount,
		};
	}, [items]);

	return (
		<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
			<StatCard
				icon={Glasses}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label="Frames in stock"
				sublabel={`${items.filter(isFrame).length} SKUs`}
				value={stats.frameUnits.toLocaleString()}
				trendColor="#2F6FE0"
				trendData={[10, 14, 12, 18, 15, 22, 19, 26]}
				footerStats={[
					{ direction: "down", label: `${stats.outOfStockCount} out of stock` },
					{ direction: "up", label: `${stats.totalSold} sold total` },
				]}
			/>

			<StatCard
				icon={Eye}
				iconColor="#D9822B"
				iconBg="#FBDFC9"
				cardBg="#FDF1E7"
				label="Lenses in stock"
				sublabel={`${items.filter(isLens).length} SKUs`}
				value={stats.lensUnits.toLocaleString()}
				trendColor="#D9822B"
				trendData={[18, 14, 20, 16, 22, 17, 24, 19]}
				footerStats={[
					{ direction: "up", label: `${stats.totalUnits.toLocaleString()} units total` },
				]}
			/>

			<StatCard
				icon={Tag}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="Average glass price"
				sublabel="Across all SKUs"
				value={formatMoney(stats.avgPrice, { decimals: 2 })}
				trendColor="#0F6E56"
				trendData={[14, 16, 15, 18, 17, 20, 19, 22]}
				footerStats={[
					{ direction: "down", label: `${formatMoney(stats.minPrice)} low` },
					{ direction: "up", label: `${formatMoney(stats.maxPrice)} high` },
					{ direction: "up", label: `${stats.brandCount} brands` },
				]}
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
				footerStats={[
					{ direction: "down", label: `${stats.outOfStockCount} out of stock` },
					{ direction: "up", label: `${formatMoney(stats.stockValue)} stock value` },
				]}
			/>
		</div>
	);
}

export default Header;
