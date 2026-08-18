"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { storageCatalogTree, useStorageCatalogTags } from "@/components/appshell/shop-catalog-shared";

// The Storage / Warehouse dashboard's sidebar
export function StorageSidebar() {
	const tags = useStorageCatalogTags();
	return (
		<AppSidebar nodes={storageCatalogTree} tags={tags} title="Product Catalog" />
	);
}
