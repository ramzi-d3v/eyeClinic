"use client";

import * as React from "react";
import { Package, Clock, CheckCircle2, Boxes } from "lucide-react";

import { useInventory } from "@/lib/inventory-store";
import StatCard from "@/components/global/statCard";

function isThisMonth(dateStr) {
	if (!dateStr) return false;
	const d = new Date(dateStr);
	const now = new Date();
	return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

export function BatchesHeader() {
	const { batches, items } = useInventory();

	const stats = React.useMemo(() => {
		const pending = batches.filter((b) => b.status === "Pending").length;
		const inTransit = batches.filter((b) => b.status === "In transit").length;
		const received = batches.filter((b) => b.status === "Received").length;
		const receivedThisMonth = batches.filter((b) => isThisMonth(b.receivedDate)).length;
		const unitsThisMonth = items
			.filter((i) => {
				const batch = batches.find((b) => b.id === i.batchId);
				return batch && isThisMonth(batch.receivedDate);
			})
			.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
		const avgItemsPerBatch = batches.length
			? (items.filter((i) => i.batchId).length / batches.length).toFixed(1)
			: "0";

		return { pending, inTransit, received, receivedThisMonth, unitsThisMonth, avgItemsPerBatch };
	}, [batches, items]);

	return (
		<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
			<StatCard
				icon={Package}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label="Total batches"
				sublabel={`${batches.length} purchase orders`}
				value={String(batches.length)}
				trendColor="#2F6FE0"
				trendData={[3, 4, 3, 5, 4, 6, 5, batches.length || 1]}
				footerStats={[
					{ direction: "up", label: `${stats.received} received` },
					{ direction: "down", label: `${stats.pending} pending` },
				]}
			/>

			<StatCard
				icon={Clock}
				iconColor="#D9822B"
				iconBg="#FBDFC9"
				cardBg="#FDF1E7"
				label="Pending / in transit"
				sublabel="Awaiting delivery"
				value={String(stats.pending + stats.inTransit)}
				trendColor="#D9822B"
				trendData={[2, 3, 2, 4, 3, 4, 3, stats.pending + stats.inTransit || 1]}
				footerStats={[
					{ direction: "down", label: `${stats.pending} pending` },
					{ direction: "up", label: `${stats.inTransit} in transit` },
				]}
			/>

			<StatCard
				icon={CheckCircle2}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="Received this month"
				sublabel="Batches marked received"
				value={String(stats.receivedThisMonth)}
				trendColor="#0F6E56"
				trendData={[1, 2, 1, 3, 2, 3, 2, stats.receivedThisMonth || 1]}
				footerStats={[{ direction: "up", label: `${stats.unitsThisMonth} units added` }]}
			/>

			<StatCard
				icon={Boxes}
				iconColor="#5B4FCF"
				iconBg="#E3E0FB"
				cardBg="#F3F1FE"
				label="Avg. SKUs per batch"
				sublabel="Glasses assigned per order"
				value={stats.avgItemsPerBatch}
				trendColor="#5B4FCF"
				trendData={[4, 5, 4, 6, 5, 7, 6, Number(stats.avgItemsPerBatch) || 1]}
				footerStats={[{ direction: "up", label: `${items.filter((i) => i.batchId).length} SKUs linked` }]}
			/>
		</div>
	);
}
