import { AppSidebar } from "@/components/appshell/app-sidebar";
import { dashboardCatalogTree, catalogTags } from "@/components/appshell/services-catalog-shared";

// The Services dashboard root's sidebar — just the Dashboard link. Records
// and Appointments each get their own sidebar (records-sidebar.jsx,
// appointments-sidebar.jsx).
export function ServicesSidebar() {
	return <AppSidebar nodes={dashboardCatalogTree} tags={catalogTags} title="Dashboard" />;
}
