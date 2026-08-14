"use client";

import * as React from "react";
import { AlertTriangle, PackageX, TrendingDown, Percent } from "lucide-react";

import { useDefects } from "@/lib/defects-store";
import { useInventory } from "@/lib/inventory-store";
import StatCard from "@/components/global/statCard";

export function DefectsHeader() {
	const { defects } = useDefects();
	const { items } = useInventory();

	const stats = React.useMemo(() => {
		const totalDefects = defects.reduce((sum, d) => sum + (Number(d.quantity) || 0), 0);
		const totalStock = items.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
		const totalSold = items.reduce((sum, i) => sum + (Number(i.sold) || 0), 0);
		const totalUnits = totalStock + totalSold + totalDefects;
		const defectRate = totalUnits ? (totalDefects / totalUnits) * 100 : 0;
		const openCount = defects.filter((d) => d.status !== "Resolved").length;

		const byModel = {};
		for (const d of defects) {
			byModel[d.itemModel] = (byModel[d.itemModel] || 0) + (Number(d.quantity) || 0);
		}
		const topModel = Object.entries(byModel).sort((a, b) => b[1] - a[1])[0];

		return { totalDefects, defectRate, topModel, openCount };
	}, [defects, items]);

	return (
		<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
			<StatCard
				icon={AlertTriangle}
				iconColor="#C0392B"
				iconBg="#F8D7D5"
				cardBg="#FDF0EF"
				label="Defects logged"
				sublabel={`${defects.length} reports`}
				value={String(defects.length)}
				trendColor="#C0392B"
				trendData={[1, 2, 1, 2, 3, 2, 3, defects.length || 1]}
				footerStats={[
					{ direction: "down", label: `${stats.totalDefects} units total` },
					{ direction: "up", label: `${stats.openCount} still open` },
				]}
			/>

			<StatCard
				icon={PackageX}
				iconColor="#D9822B"
				iconBg="#FBDFC9"
				cardBg="#FDF1E7"
				label="Units lost to defects"
				sublabel="Removed from sellable stock"
				value={String(stats.totalDefects)}
				trendColor="#D9822B"
				trendData={[1, 2, 2, 3, 2, 3, 3, stats.totalDefects || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={Percent}
				iconColor="#5B4FCF"
				iconBg="#E3E0FB"
				cardBg="#F3F1FE"
				label="Defect rate"
				sublabel="Share of all units handled"
				value={`${stats.defectRate.toFixed(1)}%`}
				trendColor="#5B4FCF"
				trendData={[1, 1.2, 1.1, 1.4, 1.3, 1.5, 1.4, stats.defectRate || 0.1]}
				footerStats={[]}
			/>

			<StatCard
				icon={TrendingDown}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="Most affected model"
				sublabel={stats.topModel ? `${stats.topModel[1]} units flagged` : "No defects yet"}
				value={stats.topModel ? stats.topModel[0] : "—"}
				trendColor="#0F6E56"
				trendData={[1, 1, 2, 1, 2, 1, 2, 1]}
				footerStats={[]}
			/>
		</div>
	);
}
