"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { overviewCatalogTree, useItemsCatalogTags } from "@/components/appshell/shop-catalog-shared";

// The Overview dashboard's sidebar
export function OverviewSidebar() {
	const tags = useItemsCatalogTags();
	return (
		<AppSidebar nodes={overviewCatalogTree} tags={tags} title="Overview" />
	);
}
