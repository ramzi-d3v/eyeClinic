import { AppSidebar } from "@/components/app-sidebar";
import { storageCatalogTree, catalogTags } from "@/components/inventory-catalog-shared";

// The Storage / Warehouse dashboard's sidebar
export function StorageSidebar() {
	return (
		<AppSidebar nodes={storageCatalogTree} tags={catalogTags} title="Product Catalog" />
	);
}
