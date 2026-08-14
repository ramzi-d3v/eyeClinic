import { AppSidebar } from "@/components/appshell/app-sidebar";
import { recordsCatalogTree, catalogTags } from "@/components/appshell/services-catalog-shared";

// The Clinical Records dashboard's sidebar — patient/clinical records.
export function RecordsSidebar() {
	return <AppSidebar nodes={recordsCatalogTree} tags={catalogTags} title="Clinical Records" />;
}
