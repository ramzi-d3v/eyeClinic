import { AppSidebar } from "@/components/appshell/app-sidebar";
import { appointmentsCatalogTree, catalogTags } from "@/components/appshell/services-catalog-shared";

// The Appointments dashboard's sidebar
export function AppointmentsSidebar() {
	return <AppSidebar nodes={appointmentsCatalogTree} tags={catalogTags} title="Appointments" />;
}
