"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { shopCatalogTree, useItemsCatalogTags } from "@/components/appshell/shop-catalog-shared";

// The Shop dashboard's sidebar — product catalog
export function ShopSidebar() {
	const tags = useItemsCatalogTags();
	return (
		<AppSidebar nodes={shopCatalogTree} tags={tags} title="Product Catalog" />
	);
}
