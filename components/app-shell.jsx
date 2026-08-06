"use client";

import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppHeader } from "@/components/app-header";
import { ServicesSidebar } from "@/components/services-sidebar";
import { InventorySidebar } from "@/components/inventory-sidebar";
import { OverviewSidebar } from "@/components/overview-sidebar";
import { BatchSidebar } from "@/components/batch-sidebar";
import { DefectsSidebar } from "@/components/defects-sidebar";
import { StorageSidebar } from "@/components/storage-sidebar";
import { IconRail } from "@/components/icon-rail";

export function AppShell({
    children
}) {
	// Each business dashboard gets its own sidebar based on the URL pathname.
	// Derived from the URL so it stays correct without extra props at every call site.
	const pathname = usePathname();
	let Sidebar = ServicesSidebar;

	if (pathname.startsWith("/inventory/overview")) {
		Sidebar = OverviewSidebar;
	} else if (pathname.startsWith("/inventory/batches")) {
		Sidebar = BatchSidebar;
	} else if (pathname.startsWith("/inventory/defects")) {
		Sidebar = DefectsSidebar;
	} else if (pathname.startsWith("/inventory/storage")) {
		Sidebar = StorageSidebar;
	} else if (pathname.startsWith("/inventory")) {
		Sidebar = InventorySidebar;
	} else if (pathname.startsWith("/services")) {
		Sidebar = ServicesSidebar;
	}

	return (
        <div className="overflow-hidden">
            <SidebarProvider className="relative h-svh" style={{ "--rail-width": "3.5rem" }}>
				<IconRail />
				<motion.div
					key={pathname}
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 0.6, ease: "easeOut" }}>
					<Sidebar />
				</motion.div>
				<SidebarInset className="md:peer-data-[variant=inset]:ml-0">
					<AppHeader />
					<motion.div
						className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 md:p-6"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ duration: 0.8, ease: "easeOut" }}>
						{children}
					</motion.div>
				</SidebarInset>
			</SidebarProvider>
        </div>
    );
}
