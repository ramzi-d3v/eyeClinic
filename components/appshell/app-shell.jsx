"use client";

import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppHeader } from "@/components/appshell/app-header";
import { ServicesSidebar } from "@/components/appshell/services-sidebar";
import { DoctorsSidebar } from "@/components/appshell/doctors-sidebar";
import { RecordsSidebar } from "@/components/appshell/records-sidebar";
import { AppointmentsSidebar } from "@/components/appshell/appointments-sidebar";
import { ShopSidebar } from "@/components/appshell/shop-sidebar";
import { OverviewSidebar } from "@/components/appshell/overview-sidebar";
import { BatchSidebar } from "@/components/appshell/batch-sidebar";
import { DefectsSidebar } from "@/components/appshell/defects-sidebar";
import { StorageSidebar } from "@/components/appshell/storage-sidebar";
import { InputsSidebar } from "@/components/appshell/inputs-sidebar";
import { IconRail } from "@/components/appshell/icon-rail";

export function AppShell({
    children
}) {
	// Each business dashboard gets its own sidebar based on the URL pathname.
	// Derived from the URL so it stays correct without extra props at every call site.
	const pathname = usePathname();
	let Sidebar = ServicesSidebar;

	if (pathname === "/shop" || pathname === "/shop/") {
		Sidebar = OverviewSidebar;
	} else if (pathname.startsWith("/shop/batches")) {
		Sidebar = BatchSidebar;
	} else if (pathname.startsWith("/shop/defects")) {
		Sidebar = DefectsSidebar;
	} else if (pathname.startsWith("/shop/storage")) {
		Sidebar = StorageSidebar;
	} else if (pathname.startsWith("/shop/inputs")) {
		Sidebar = InputsSidebar;
	} else if (pathname.startsWith("/shop")) {
		Sidebar = ShopSidebar;
	} else if (pathname.startsWith("/services/doctors")) {
		Sidebar = DoctorsSidebar;
	} else if (pathname.startsWith("/services/records")) {
		Sidebar = RecordsSidebar;
	} else if (pathname.startsWith("/services/appointments")) {
		Sidebar = AppointmentsSidebar;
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
