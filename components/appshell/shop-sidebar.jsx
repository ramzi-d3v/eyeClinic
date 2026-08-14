import { AppSidebar } from "@/components/appshell/app-sidebar";
import { shopCatalogTree, catalogTags } from "@/components/appshell/shop-catalog-shared";

// The Shop dashboard's sidebar — product catalog
export function ShopSidebar() {
	return (
		<AppSidebar nodes={shopCatalogTree} tags={catalogTags} title="Product Catalog" />
	);
}
