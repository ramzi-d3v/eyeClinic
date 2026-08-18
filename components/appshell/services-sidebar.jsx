"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { dashboardCatalogTree, useAppointmentsCatalogTags } from "@/components/appshell/services-catalog-shared";

// The Services dashboard root's sidebar — just the Dashboard link. Records
// and Appointments each get their own sidebar (records-sidebar.jsx,
// appointments-sidebar.jsx).
export function ServicesSidebar() {
	const tags = useAppointmentsCatalogTags();
	return <AppSidebar nodes={dashboardCatalogTree} tags={tags} title="Dashboard" />;
}
