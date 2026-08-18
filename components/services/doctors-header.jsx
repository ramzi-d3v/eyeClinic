"use client";

import * as React from "react";
import { UserCheck, Stethoscope, Award, Users } from "lucide-react";

import { useServices } from "@/lib/services-store";
import StatCard, { StatCardDeck } from "@/components/global/statCard";

export function DoctorsHeader() {
	const { doctors = [] } = useServices();

	const stats = React.useMemo(() => {
		const total = doctors.length;
		const active = doctors.filter((d) => (d.status || "Active").toLowerCase() === "active").length;
		const optometrists = doctors.filter(
			(d) => (d.role || "").toLowerCase().includes("optometrist") || (d.role || "").includes("OD")
		).length;
		const ophthalmologists = doctors.filter(
			(d) =>
				(d.role || "").toLowerCase().includes("ophthalmologist") ||
				(d.role || "").toLowerCase().includes("surgeon") ||
				(d.role || "").includes("MD")
		).length;
		return { total, active, optometrists, ophthalmologists };
	}, [doctors]);

	return (
		<StatCardDeck>
			<StatCard
				icon={Users}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label="Total Medical Staff"
				sublabel="Registered practitioners"
				value={String(stats.total)}
				trendColor="#2F6FE0"
				trendData={[2, 2, 3, 3, 4, 4, 4, stats.total || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={UserCheck}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="Active Specialists"
				sublabel="Currently available"
				value={String(stats.active)}
				trendColor="#0F6E56"
				trendData={[1, 2, 2, 3, 3, 3, 4, stats.active || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={Stethoscope}
				iconColor="#8E44AD"
				iconBg="#EBDDF7"
				cardBg="#F6EFFC"
				label="Optometrists (OD)"
				sublabel="Primary eye care"
				value={String(stats.optometrists)}
				trendColor="#8E44AD"
				trendData={[1, 1, 2, 2, 2, 2, 2, stats.optometrists || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={Award}
				iconColor="#D9822B"
				iconBg="#FBDFC9"
				cardBg="#FDF1E7"
				label="Ophthalmologists (MD)"
				sublabel="Surgical & pathology"
				value={String(stats.ophthalmologists)}
				trendColor="#D9822B"
				trendData={[1, 1, 1, 2, 2, 2, 2, stats.ophthalmologists || 1]}
				footerStats={[]}
			/>
		</StatCardDeck>
	);
}
