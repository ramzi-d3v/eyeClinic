"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { batchCatalogTree, useBatchCatalogTags } from "@/components/appshell/shop-catalog-shared";

// The Batch Management dashboard's sidebar
export function BatchSidebar() {
	const tags = useBatchCatalogTags();
	return (
		<AppSidebar nodes={batchCatalogTree} tags={tags} title="Batch Management" />
	);
}
