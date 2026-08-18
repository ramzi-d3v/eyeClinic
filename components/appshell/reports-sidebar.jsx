"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { reportsCatalogTree, useReportsCatalogTags } from "@/components/appshell/services-catalog-shared";

// The Clinical Reports & Analytics sidebar
export function ReportsSidebar() {
	const tags = useReportsCatalogTags();
	return <AppSidebar nodes={reportsCatalogTree} tags={tags} title="Reports & Analytics" />;
}
