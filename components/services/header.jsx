"use client";

import * as React from "react";

import { useServices } from "@/lib/services-store";
import StatCard, { StatCardDeck } from "@/components/global/statCard";

const todayStr = () => new Date().toISOString().slice(0, 10);

function isThisMonth(dateStr) {
	if (!dateStr) return false;
	const d = new Date(dateStr);
	if (Number.isNaN(d.getTime())) return false;
	const now = new Date();
	return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

/**
 * ServicesHeader
 * The Services dashboard's KPI deck — same StatCard design as the inner
 * clinical pages (Appointments, Records, Doctors), so the dashboard reads as
 * the same product rather than its own one-off card style.
 */
export function ServicesHeader() {
	const { patients, appointments } = useServices();

	const stats = React.useMemo(() => {
		const today = todayStr();
		const todays = appointments.filter((a) => a.date === today);

		return {
			totalPatients: patients.length,
			visitedThisMonth: patients.filter((p) => isThisMonth(p.lastVisit)).length,
			newThisMonth: patients.filter((p) => isThisMonth(p.createdAt)).length,
			todaysCount: todays.length,
			todaysScheduled: todays.filter((a) => a.status === "Scheduled").length,
			upcomingCount: appointments.filter((a) => a.status === "Scheduled" && a.date >= today).length,
			completedThisMonth: appointments.filter(
				(a) => a.status === "Completed" && isThisMonth(a.date)
			).length,
			totalAppointments: appointments.length,
			noShowCount: appointments.filter((a) => a.status === "No-show").length,
			cancelledCount: appointments.filter((a) => a.status === "Cancelled").length,
		};
	}, [patients, appointments]);

	return (
		<StatCardDeck>
			<StatCard
				iconColor="#2F6FE0"
				cardBg="#EEF4FD"
				label="Active patient records"
				sublabel="Registered at the clinic"
				value={stats.totalPatients.toLocaleString()}
				footerStats={[
					{ direction: "up", label: `${stats.newThisMonth} new this month` },
					{ direction: "up", label: `${stats.visitedThisMonth} visited` },
				]}
			/>

			<StatCard
				iconColor="#D9822B"
				cardBg="#FDF1E7"
				label="Today's appointments"
				sublabel="On the schedule today"
				value={String(stats.todaysCount)}
				footerStats={[
					{ direction: "up", label: `${stats.todaysScheduled} remaining` },
					{ direction: "up", label: `${stats.upcomingCount} scheduled ahead` },
				]}
			/>

			<StatCard
				iconColor="#0F6E56"
				cardBg="#EAF7F2"
				label="Completed this month"
				sublabel="Consultations delivered"
				value={String(stats.completedThisMonth)}
				footerStats={[{ direction: "up", label: `${stats.totalAppointments} lifetime` }]}
			/>

			<StatCard
				iconColor="#C0392B"
				cardBg="#FDF0EF"
				label="Follow-up needed"
				sublabel="No-shows and cancellations"
				value={String(stats.noShowCount + stats.cancelledCount)}
				footerStats={[
					{ direction: "down", label: `${stats.noShowCount} no-shows` },
					{ direction: "down", label: `${stats.cancelledCount} cancelled` },
				]}
			/>
		</StatCardDeck>
	);
}

export default ServicesHeader;
