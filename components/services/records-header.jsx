"use client";

import * as React from "react";
import { Users, CalendarClock, Contact, ShieldAlert } from "lucide-react";

import { useServices } from "@/lib/services-store";
import StatCard from "@/components/global/statCard";

function isThisMonth(dateStr) {
	if (!dateStr) return false;
	const d = new Date(dateStr);
	const now = new Date();
	return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

export function RecordsHeader() {
	const { patients } = useServices();

	const stats = React.useMemo(() => {
		const visitedThisMonth = patients.filter((p) => isThisMonth(p.lastVisit)).length;
		const withRx = patients.filter((p) => p.sphereRight || p.sphereLeft).length;
		const withAllergies = patients.filter((p) => p.allergies && p.allergies !== "None known").length;
		return { visitedThisMonth, withRx, withAllergies };
	}, [patients]);

	return (
		<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
			<StatCard
				icon={Users}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label="Total patients"
				sublabel="On file"
				value={String(patients.length)}
				trendColor="#2F6FE0"
				trendData={[2, 3, 3, 4, 4, 5, 5, patients.length || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={CalendarClock}
				iconColor="#D9822B"
				iconBg="#FBDFC9"
				cardBg="#FDF1E7"
				label="Visited this month"
				sublabel="Recent activity"
				value={String(stats.visitedThisMonth)}
				trendColor="#D9822B"
				trendData={[1, 2, 1, 2, 2, 3, 2, stats.visitedThisMonth || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={Contact}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="With prescription on file"
				sublabel="Ready for reorder"
				value={String(stats.withRx)}
				trendColor="#0F6E56"
				trendData={[1, 2, 2, 3, 3, 4, 4, stats.withRx || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={ShieldAlert}
				iconColor="#C0392B"
				iconBg="#F8D7D5"
				cardBg="#FDF0EF"
				label="Allergy flags"
				sublabel="Review before fitting"
				value={String(stats.withAllergies)}
				trendColor="#C0392B"
				trendData={[0, 1, 0, 1, 1, 1, 0, stats.withAllergies || 0]}
				footerStats={[]}
			/>
		</div>
	);
}
