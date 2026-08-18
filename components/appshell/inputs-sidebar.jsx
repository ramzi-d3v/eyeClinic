"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { inputsCatalogTree, useInputsCatalogTags } from "@/components/appshell/shop-catalog-shared";

// The Inputs (master data) dashboard's sidebar — units, categories, colors,
// brands, suppliers, coatings, forms.
export function InputsSidebar() {
	const tags = useInputsCatalogTags();
	return <AppSidebar nodes={inputsCatalogTree} tags={tags} title="Inputs" />;
}
