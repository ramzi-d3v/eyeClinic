"use client";

import * as React from "react";
import { ClipboardList, Truck, AlertTriangle, DollarSign } from "lucide-react";

import { usePurchaseOrders, orderTotal, isOverdue } from "@/lib/purchase-orders-store";
import StatCard from "@/components/global/statCard";
import { formatMoney } from "@/lib/utils";

export function PurchaseOrdersHeader() {
	const { orders } = usePurchaseOrders();

	const stats = React.useMemo(() => {
		const draft = orders.filter((o) => o.status === "Draft").length;
		const ordered = orders.filter((o) => o.status === "Ordered").length;
		const received = orders.filter((o) => o.status === "Received").length;
		const overdue = orders.filter(isOverdue).length;

		// "Open" = still costing money you haven't taken delivery on.
		const openOrders = orders.filter(
			(o) => o.status !== "Received" && o.status !== "Cancelled"
		);
		const openValue = openOrders.reduce((sum, o) => sum + orderTotal(o), 0);
		const totalValue = orders
			.filter((o) => o.status !== "Cancelled")
			.reduce((sum, o) => sum + orderTotal(o), 0);

		return { draft, ordered, received, overdue, openValue, totalValue, openCount: openOrders.length };
	}, [orders]);

	return (
		<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
			<StatCard
				icon={ClipboardList}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label="Total orders"
				sublabel={`${stats.received} received`}
				value={String(orders.length)}
				trendColor="#2F6FE0"
				trendData={[2, 3, 3, 4, 4, 5, 5, orders.length || 1]}
				footerStats={[
					{ direction: "down", label: `${stats.draft} draft` },
					{ direction: "up", label: `${stats.ordered} ordered` },
				]}
			/>

			<StatCard
				icon={Truck}
				iconColor="#D9822B"
				iconBg="#FBDFC9"
				cardBg="#FDF1E7"
				label="Open orders"
				sublabel="Awaiting delivery"
				value={String(stats.openCount)}
				trendColor="#D9822B"
				trendData={[1, 2, 1, 2, 2, 3, 2, stats.openCount || 1]}
				footerStats={[{ direction: "up", label: `${formatMoney(stats.openValue)} committed` }]}
			/>

			<StatCard
				icon={AlertTriangle}
				iconColor="#C0392B"
				iconBg="#F8D7D5"
				cardBg="#FDF0EF"
				label="Overdue"
				sublabel="Past expected date"
				value={String(stats.overdue)}
				trendColor="#C0392B"
				trendData={[0, 1, 0, 1, 1, 2, 1, stats.overdue || 0]}
				footerStats={[]}
			/>

			<StatCard
				icon={DollarSign}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="Order value"
				sublabel="Excluding cancelled"
				value={formatMoney(stats.totalValue)}
				trendColor="#0F6E56"
				trendData={[4, 5, 5, 6, 6, 7, 7, 8]}
				footerStats={[]}
			/>
		</div>
	);
}
