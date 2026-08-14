import { AppSidebar } from "@/components/appshell/app-sidebar";
import { overviewCatalogTree, catalogTags } from "@/components/appshell/shop-catalog-shared";

// The Overview dashboard's sidebar
export function OverviewSidebar() {
	return (
		<AppSidebar nodes={overviewCatalogTree} tags={catalogTags} title="Overview" />
	);
}
