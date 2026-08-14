"use client";

import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { CustomSidebarTrigger } from "@/components/appshell/custom-sidebar-trigger";
import { AppBreadcrumbs } from "@/components/appshell/app-breadcrumbs";
import { NavUser } from "@/components/appshell/nav-user";
import { ThemeSwitcher } from "@/components/appshell/theme-switcher";
import { Button } from "@/components/ui/button";
import { SendIcon, BellIcon } from "lucide-react";

export function AppHeader() {
	return (
        <header
            className={cn(
                "sticky top-0 z-50 flex h-14 shrink-0 items-center justify-between gap-2 border-b px-4 md:px-6"
            )}>
            <div className="flex items-center gap-3">
				<CustomSidebarTrigger />
				<Separator
                    className="mr-2 h-4 data-[orientation=vertical]:self-center"
                    orientation="vertical" />
				<AppBreadcrumbs />
			</div>
            <div className="flex items-center gap-3">
				<ThemeSwitcher />
				{/* <Button size="icon-sm" variant="outline">
					<SendIcon />
				</Button> */}
				<Button aria-label="Notifications" size="icon-sm" variant="outline">
					<BellIcon />
				</Button>
				<Separator
                    className="h-4 data-[orientation=vertical]:self-center"
                    orientation="vertical" />
				<NavUser />
			</div>
        </header>
    );
}
