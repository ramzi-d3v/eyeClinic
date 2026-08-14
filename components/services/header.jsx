"use client";

import * as React from "react";
import { Users, CalendarCheck, CheckCircle2, AlertTriangle } from "lucide-react";

import { useServices } from "@/lib/services-store";
import StatCard from "@/components/global/statCard";

const todayStr = () => new Date().toISOString().slice(0, 10);

function isThisMonth(dateStr) {
	if (!dateStr) return false;
	const d = new Date(dateStr);
	if (Number.isNaN(d.getTime())) return false;
	const now = new Date();
	return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

function Header() {
	const { patients, appointments } = useServices();

	const stats = React.useMemo(() => {
		const today = todayStr();
		const todays = appointments.filter((a) => a.date === today);
		const upcoming = appointments.filter((a) => a.status === "Scheduled" && a.date >= today);
		const completedThisMonth = appointments.filter(
			(a) => a.status === "Completed" && isThisMonth(a.date)
		);
		const noShows = appointments.filter((a) => a.status === "No-show");
		const cancelled = appointments.filter((a) => a.status === "Cancelled");
		const visitedThisMonth = patients.filter((p) => isThisMonth(p.lastVisit));
		const newThisMonth = patients.filter((p) => isThisMonth(p.createdAt));

		return {
			totalPatients: patients.length,
			visitedThisMonth: visitedThisMonth.length,
			newThisMonth: newThisMonth.length,
			todaysCount: todays.length,
			upcomingCount: upcoming.length,
			completedThisMonth: completedThisMonth.length,
			totalAppointments: appointments.length,
			noShowCount: noShows.length,
			cancelledCount: cancelled.length,
		};
	}, [patients, appointments]);

	const needsAttention = stats.noShowCount + stats.cancelledCount;

	return (
		<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
			<StatCard
				icon={Users}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label="Total patients"
				sublabel="Active records"
				value={stats.totalPatients.toLocaleString()}
				trendColor="#2F6FE0"
				trendData={[8, 9, 8, 10, 9, 11, 10, stats.totalPatients || 1]}
				footerStats={[
					{ direction: "up", label: `${stats.newThisMonth} new this month` },
					{ direction: "up", label: `${stats.visitedThisMonth} visited this month` },
				]}
			/>

			<StatCard
				icon={CalendarCheck}
				iconColor="#D9822B"
				iconBg="#FBDFC9"
				cardBg="#FDF1E7"
				label="Today's appointments"
				sublabel={todayStr()}
				value={String(stats.todaysCount)}
				trendColor="#D9822B"
				trendData={[2, 3, 2, 4, 3, 5, 4, stats.todaysCount || 1]}
				footerStats={[{ direction: "up", label: `${stats.upcomingCount} upcoming` }]}
			/>

			<StatCard
				icon={CheckCircle2}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="Completed this month"
				sublabel="Appointments"
				value={String(stats.completedThisMonth)}
				trendColor="#0F6E56"
				trendData={[3, 4, 4, 5, 5, 6, 6, stats.completedThisMonth || 1]}
				footerStats={[
					{ direction: "up", label: `${stats.totalAppointments} total appointments` },
				]}
			/>

			<StatCard
				icon={AlertTriangle}
				iconColor="#C0392B"
				iconBg="#F8D7D5"
				cardBg="#FDF0EF"
				label="Needs attention"
				sublabel="No-shows & cancellations"
				value={String(needsAttention)}
				trendColor="#C0392B"
				trendData={[1, 2, 1, 2, 1, 2, 1, needsAttention || 1]}
				footerStats={[
					{ direction: "down", label: `${stats.noShowCount} no-shows` },
					{ direction: "down", label: `${stats.cancelledCount} cancelled` },
				]}
			/>
		</div>
	);
}

export default Header;
