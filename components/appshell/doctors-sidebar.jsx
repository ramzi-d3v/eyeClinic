"use client";

import { AppSidebar } from "@/components/appshell/app-sidebar";
import { doctorsCatalogTree, useDoctorsCatalogTags } from "@/components/appshell/services-catalog-shared";

// The Doctors & Staff section sidebar
export function DoctorsSidebar() {
	const tags = useDoctorsCatalogTags();
	return <AppSidebar nodes={doctorsCatalogTree} tags={tags} title="Doctors & Staff" />;
}
