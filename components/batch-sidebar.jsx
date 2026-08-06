import { AppSidebar } from "@/components/app-sidebar";
import { batchCatalogTree, catalogTags } from "@/components/inventory-catalog-shared";

// The Batch Management dashboard's sidebar
export function BatchSidebar() {
	return (
		<AppSidebar nodes={batchCatalogTree} tags={catalogTags} title="Batch Management" />
	);
}
