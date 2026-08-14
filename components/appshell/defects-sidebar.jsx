import { AppSidebar } from "@/components/appshell/app-sidebar";
import { defectsCatalogTree, catalogTags } from "@/components/appshell/shop-catalog-shared";

// The Defects Management dashboard's sidebar
export function DefectsSidebar() {
	return (
		<AppSidebar nodes={defectsCatalogTree} tags={catalogTags} title="Defects" />
	);
}
