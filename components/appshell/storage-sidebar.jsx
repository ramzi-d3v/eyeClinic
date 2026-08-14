import { AppSidebar } from "@/components/appshell/app-sidebar";
import { storageCatalogTree, catalogTags } from "@/components/appshell/shop-catalog-shared";

// The Storage / Warehouse dashboard's sidebar
export function StorageSidebar() {
	return (
		<AppSidebar nodes={storageCatalogTree} tags={catalogTags} title="Product Catalog" />
	);
}
