"use client";

import * as React from "react";
import { DollarSign, ShoppingBag, CalendarCheck, TrendingUp } from "lucide-react";

import { useInventory } from "@/lib/inventory-store";
import { useDefects } from "@/lib/defects-store";
import { useServices } from "@/lib/services-store";
import StatCard from "@/components/global/statCard";
import { TopSellersTable } from "@/components/services/top-sellers-table";
import { AppointmentsByServiceSummary } from "@/components/services/appointments-by-service-summary";
import { formatMoney } from "@/lib/utils";

export function ReportsView() {
	const { items } = useInventory();
	const { defects } = useDefects();
	const { appointments } = useServices();

	const stats = React.useMemo(() => {
		const revenue = items.reduce((sum, i) => sum + (Number(i.sold) || 0) * (Number(i.price) || 0), 0);
		const unitsSold = items.reduce((sum, i) => sum + (Number(i.sold) || 0), 0);
		const completedAppointments = appointments.filter((a) => a.status === "Completed").length;
		const defectUnits = defects.reduce((sum, d) => sum + (Number(d.quantity) || 0), 0);

		return { revenue, unitsSold, completedAppointments, defectUnits };
	}, [items, appointments, defects]);

	return (
		<div className="flex w-full flex-col gap-6">
			<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
				<StatCard
					icon={DollarSign}
					iconColor="#0F6E56"
					iconBg="#CDEFE1"
					cardBg="#EAF7F2"
					label="Revenue from sold stock"
					sublabel="Lifetime, all SKUs"
					value={formatMoney(stats.revenue)}
					trendColor="#0F6E56"
					trendData={[4, 6, 5, 8, 7, 9, 8, 10]}
					footerStats={[]}
				/>
				<StatCard
					icon={ShoppingBag}
					iconColor="#2F6FE0"
					iconBg="#DCE9FB"
					cardBg="#EEF4FD"
					label="Units sold"
					sublabel="Lifetime"
					value={stats.unitsSold.toLocaleString()}
					trendColor="#2F6FE0"
					trendData={[3, 5, 4, 7, 6, 8, 7, 9]}
					footerStats={[]}
				/>
				<StatCard
					icon={CalendarCheck}
					iconColor="#D9822B"
					iconBg="#FBDFC9"
					cardBg="#FDF1E7"
					label="Appointments completed"
					sublabel="All time"
					value={String(stats.completedAppointments)}
					trendColor="#D9822B"
					trendData={[1, 2, 2, 3, 3, 4, 4, stats.completedAppointments || 1]}
					footerStats={[]}
				/>
				<StatCard
					icon={TrendingUp}
					iconColor="#C0392B"
					iconBg="#F8D7D5"
					cardBg="#FDF0EF"
					label="Units lost to defects"
					sublabel="Removed from stock"
					value={String(stats.defectUnits)}
					trendColor="#C0392B"
					trendData={[1, 1, 2, 1, 2, 1, 2, stats.defectUnits || 1]}
					footerStats={[]}
				/>
			</div>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<TopSellersTable limit={5} />
				<AppointmentsByServiceSummary />
			</div>
		</div>
	);
}
