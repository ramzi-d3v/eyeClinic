"use client";

import * as React from "react";
import { Package, Clock, CheckCircle2, AlertTriangle } from "lucide-react";

import { useInventory } from "@/lib/inventory-store";
import { useMedicationBatches, getExpiryStatus } from "@/lib/medication-batches-store";
import StatCard, { StatCardDeck } from "@/components/global/statCard";

function isThisMonth(dateStr) {
	if (!dateStr) return false;
	const d = new Date(dateStr);
	const now = new Date();
	return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

/**
 * AllBatchesHeader
 * The stat-card row for the all-batches catalog page — combines inventory
 * batches and medication batches into a single aggregate, same shape as
 * BatchesHeader / MedicationBatchesHeader.
 */
export function AllBatchesHeader() {
	const { batches: inventoryBatches } = useInventory();
	const { batches: medicationBatches } = useMedicationBatches();

	const stats = React.useMemo(() => {
		const all = [...inventoryBatches, ...medicationBatches];
		const pending = all.filter((b) => b.status === "Pending").length;
		const inTransit = all.filter((b) => b.status === "In transit").length;
		const received = all.filter((b) => b.status === "Received").length;
		const receivedThisMonth = all.filter((b) => isThisMonth(b.receivedDate)).length;
		const expiring = medicationBatches.filter((b) => getExpiryStatus(b) === "Expiring soon").length;
		const expired = medicationBatches.filter((b) => getExpiryStatus(b) === "Expired").length;

		return { total: all.length, pending, inTransit, received, receivedThisMonth, expiring, expired };
	}, [inventoryBatches, medicationBatches]);

	return (
		<StatCardDeck>
			<StatCard
				icon={Package}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label="Total batches"
				sublabel={`${inventoryBatches.length} inventory · ${medicationBatches.length} medication`}
				value={String(stats.total)}
				trendColor="#2F6FE0"
				trendData={[3, 4, 3, 5, 4, 6, 5, stats.total || 1]}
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
				footerStats={[{ direction: "up", label: `${stats.total} batches total` }]}
			/>

			<StatCard
				icon={AlertTriangle}
				iconColor="#C0392B"
				iconBg="#F8D7D5"
				cardBg="#FDF0EF"
				label="Expiry alerts"
				sublabel="Medication expiring within 30 days"
				value={String(stats.expiring + stats.expired)}
				trendColor="#C0392B"
				trendData={[1, 1, 2, 1, 2, 2, 1, stats.expiring + stats.expired || 0]}
				footerStats={[
					{ direction: "down", label: `${stats.expired} expired` },
					{ direction: "up", label: `${stats.expiring} expiring soon` },
				]}
			/>
		</StatCardDeck>
	);
}
