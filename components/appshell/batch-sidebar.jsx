import { AppSidebar } from "@/components/appshell/app-sidebar";
import { batchCatalogTree, catalogTags } from "@/components/appshell/shop-catalog-shared";

// The Batch Management dashboard's sidebar
export function BatchSidebar() {
	return (
		<AppSidebar nodes={batchCatalogTree} tags={catalogTags} title="Batch Management" />
	);
}
