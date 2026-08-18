"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { defectsCatalogTree, useDefectsCatalogTags } from "@/components/appshell/shop-catalog-shared";

// The Defects Management dashboard's sidebar
export function DefectsSidebar() {
	const tags = useDefectsCatalogTags();
	return (
		<AppSidebar nodes={defectsCatalogTree} tags={tags} title="Defects" />
	);
}
