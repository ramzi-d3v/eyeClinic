import { AppSidebar } from "@/components/app-sidebar";
import { inventoryCatalogTree, catalogTags } from "@/components/inventory-catalog-shared";

// The Inventory dashboard's sidebar — product catalog
export function InventorySidebar() {
	return (
		<AppSidebar nodes={inventoryCatalogTree} tags={catalogTags} title="Product Catalog" />
	);
}
