"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { appointmentsCatalogTree, useAppointmentsCatalogTags } from "@/components/appshell/services-catalog-shared";

// The Appointments dashboard's sidebar
export function AppointmentsSidebar() {
	const tags = useAppointmentsCatalogTags();
	return <AppSidebar nodes={appointmentsCatalogTree} tags={tags} title="Appointments" />;
}
