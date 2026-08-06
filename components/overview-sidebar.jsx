import { AppSidebar } from "@/components/app-sidebar";
import { overviewCatalogTree, catalogTags } from "@/components/inventory-catalog-shared";

// The Overview dashboard's sidebar
export function OverviewSidebar() {
	return (
		<AppSidebar nodes={overviewCatalogTree} tags={catalogTags} title="Overview" />
	);
}
