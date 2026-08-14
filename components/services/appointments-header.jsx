"use client";

import * as React from "react";
import { CalendarCheck, Clock, CheckCircle2, UserX } from "lucide-react";

import { useServices } from "@/lib/services-store";
import StatCard from "@/components/global/statCard";

const todayStr = () => new Date().toISOString().slice(0, 10);

export function AppointmentsHeader() {
	const { appointments } = useServices();

	const stats = React.useMemo(() => {
		const today = todayStr();
		const todays = appointments.filter((a) => a.date === today);
		const upcoming = appointments.filter((a) => a.status === "Scheduled" && a.date >= today);
		const completed = appointments.filter((a) => a.status === "Completed");
		const noShows = appointments.filter((a) => a.status === "No-show");
		return { todays, upcoming, completed, noShows };
	}, [appointments]);

	return (
		<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
			<StatCard
				icon={CalendarCheck}
				iconColor="#2F6FE0"
				iconBg="#DCE9FB"
				cardBg="#EEF4FD"
				label="Today's appointments"
				sublabel={todayStr()}
				value={String(stats.todays.length)}
				trendColor="#2F6FE0"
				trendData={[2, 3, 2, 4, 3, 5, 4, stats.todays.length || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={Clock}
				iconColor="#D9822B"
				iconBg="#FBDFC9"
				cardBg="#FDF1E7"
				label="Upcoming"
				sublabel="Scheduled ahead"
				value={String(stats.upcoming.length)}
				trendColor="#D9822B"
				trendData={[3, 4, 3, 5, 4, 6, 5, stats.upcoming.length || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={CheckCircle2}
				iconColor="#0F6E56"
				iconBg="#CDEFE1"
				cardBg="#EAF7F2"
				label="Completed"
				sublabel="All time"
				value={String(stats.completed.length)}
				trendColor="#0F6E56"
				trendData={[1, 2, 2, 3, 3, 4, 4, stats.completed.length || 1]}
				footerStats={[]}
			/>

			<StatCard
				icon={UserX}
				iconColor="#C0392B"
				iconBg="#F8D7D5"
				cardBg="#FDF0EF"
				label="No-shows"
				sublabel="All time"
				value={String(stats.noShows.length)}
				trendColor="#C0392B"
				trendData={[0, 1, 0, 1, 0, 1, 0, stats.noShows.length || 0]}
				footerStats={[]}
			/>
		</div>
	);
}
