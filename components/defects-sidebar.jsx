import { AppSidebar } from "@/components/app-sidebar";
import { defectsCatalogTree, catalogTags } from "@/components/inventory-catalog-shared";

// The Defects Management dashboard's sidebar
export function DefectsSidebar() {
	return (
		<AppSidebar nodes={defectsCatalogTree} tags={catalogTags} title="Defects" />
	);
}
