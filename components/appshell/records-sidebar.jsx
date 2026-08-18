"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { recordsCatalogTree, useRecordsCatalogTags } from "@/components/appshell/services-catalog-shared";

// The Clinical Records dashboard's sidebar — patient/clinical records.
export function RecordsSidebar() {
	const tags = useRecordsCatalogTags();
	return <AppSidebar nodes={recordsCatalogTree} tags={tags} title="Clinical Records" />;
}
