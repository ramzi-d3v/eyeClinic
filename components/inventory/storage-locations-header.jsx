"use client";

import * as React from "react";
import { Warehouse, DoorOpen, PackageCheck, AlertTriangle } from "lucide-react";

import { useStorageLocations } from "@/lib/storage-locations-store";
import { useInventory } from "@/lib/inventory-store";
import StatCard from "@/components/global/statCard";

function occupancyStage(batchCount) {
	if (batchCount <= 0) return "Empty";
	if (batchCount <= 2) return "In use";
	return "At capacity";
}

export function StorageLocationsHeader() {
	const { locations } = useStorageLocations();
	const { batches } = useInventory();

	const stats = React.useMemo(() => {
		const rooms = new Set(locations.map((l) => l.room)).size;
		const occupancy = locations.map((l) => {
			const count = batches.filter((b) => b.storageLocationId === l.id).length;
			return occupancyStage(count);
		});
		const empty = occupancy.filter((s) => s === "Empty").length;
		const atCapacity = occupancy.filter((s) => s === "At capacity").length;

		return { rooms, empty, atCapacity };
	}, [locations, batches]);

	return (
		<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
			<StatCard
				icon={Warehouse}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label="Total locations"
				sublabel="Registered rooms and shelves"
				value={String(locations.length)}
				trendColor="#2F6FE0"
				trendData={[2, 3, 3, 4, 4, 5, 5, locations.length || 1]}
				footerStats={[{ direction: "up", label: `${stats.rooms} room${stats.rooms === 1 ? "" : "s"}` }]}
			/>

			<StatCard
				icon={DoorOpen}
				iconColor="#5B4FCF"
				iconBg="#E3E0FB"
				cardBg="#F3F1FE"
				label="Rooms"
				sublabel="Distinct storage rooms"
				value={String(stats.rooms)}
				trendColor="#5B4FCF"
				trendData={[1, 2, 2, 2, 3, 3, 3, stats.rooms || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={PackageCheck}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="Empty locations"
				sublabel="No batches assigned"
				value={String(stats.empty)}
				trendColor="#0F6E56"
				trendData={[2, 2, 3, 2, 3, 2, 2, stats.empty || 0]}
				footerStats={[]}
			/>

			<StatCard
				icon={AlertTriangle}
				iconColor="#C0392B"
				iconBg="#F8D7D5"
				cardBg="#FDF0EF"
				label="At capacity"
				sublabel="3+ batches on one shelf"
				value={String(stats.atCapacity)}
				trendColor="#C0392B"
				trendData={[0, 1, 0, 1, 1, 1, 0, stats.atCapacity || 0]}
				footerStats={[]}
			/>
		</div>
	);
}
