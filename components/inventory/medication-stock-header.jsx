"use client";

import * as React from "react";
import { Pill, Truck, AlertTriangle, DollarSign } from "lucide-react";

import { useMedicationBatches, getExpiryStatus } from "@/lib/medication-batches-store";
import StatCard from "@/components/global/statCard";
import { formatMoney } from "@/lib/utils";

export function MedicationStockHeader() {
	const { batches } = useMedicationBatches();

	const stats = React.useMemo(() => {
		// Only received batches are physically on the shelf — anything else is
		// still in transit and would overstate stock if counted here.
		const received = batches.filter((b) => b.status === "Received");
		const onHand = received.reduce((sum, b) => sum + (Number(b.quantity) || 0), 0);
		const stockValue = received.reduce(
			(sum, b) => sum + (Number(b.quantity) || 0) * (Number(b.price) || 0),
			0
		);
		const incoming = batches
			.filter((b) => b.status !== "Received" && b.status !== "Cancelled")
			.reduce((sum, b) => sum + (Number(b.quantity) || 0), 0);

		const expiring = received.filter((b) => getExpiryStatus(b) === "Expiring soon").length;
		const expired = received.filter((b) => getExpiryStatus(b) === "Expired").length;

		const drugCount = new Set(
			batches.map((b) => [b.drugName, b.form, b.dosage].join("|").toLowerCase())
		).size;

		return { onHand, stockValue, incoming, expiring, expired, drugCount };
	}, [batches]);

	return (
		<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
			<StatCard
				icon={Pill}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label="Units on hand"
				sublabel={`${stats.drugCount} distinct drug${stats.drugCount === 1 ? "" : "s"}`}
				value={stats.onHand.toLocaleString()}
				trendColor="#2F6FE0"
				trendData={[10, 14, 12, 18, 15, 22, 19, stats.onHand || 1]}
				footerStats={[{ direction: "up", label: `${formatMoney(stats.stockValue)} stock value` }]}
			/>

			<StatCard
				icon={Truck}
				iconColor="#D9822B"
				iconBg="#FBDFC9"
				cardBg="#FDF1E7"
				label="Incoming"
				sublabel="On batches not yet received"
				value={stats.incoming.toLocaleString()}
				trendColor="#D9822B"
				trendData={[2, 3, 2, 4, 3, 4, 3, stats.incoming || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={AlertTriangle}
				iconColor="#C0392B"
				iconBg="#F8D7D5"
				cardBg="#FDF0EF"
				label="Expiry alerts"
				sublabel="On-hand batches at risk"
				value={String(stats.expiring + stats.expired)}
				trendColor="#C0392B"
				trendData={[1, 1, 2, 1, 2, 2, 1, stats.expiring + stats.expired || 0]}
				footerStats={[
					{ direction: "down", label: `${stats.expired} expired` },
					{ direction: "up", label: `${stats.expiring} expiring soon` },
				]}
			/>

			<StatCard
				icon={DollarSign}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="Stock value"
				sublabel="Received medication on hand"
				value={formatMoney(stats.stockValue)}
				trendColor="#0F6E56"
				trendData={[4, 5, 5, 6, 6, 7, 7, 8]}
				footerStats={[]}
			/>
		</div>
	);
}
