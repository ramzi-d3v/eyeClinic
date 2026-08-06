import { AppSidebar } from "@/components/app-sidebar";
import { folderTree, tags } from "@/components/knowledge-shared";

// The Services (Business 1) dashboard's sidebar — patient/clinical records.
export function ServicesSidebar() {
	return <AppSidebar nodes={folderTree} tags={tags} title="Clinical Records" />;
}
