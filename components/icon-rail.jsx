"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { LogoIcon } from "@/components/logo";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { servicesRailLinks, businessRailLinks } from "@/components/knowledge-shared";
import { cn } from "@/lib/utils";

export function IconRail() {
	const pathname = usePathname();

	// Determine which railLinks to show based on current path
	const isServicesSection =
		pathname.startsWith("/services") ||
		pathname.startsWith("/records") ||
		pathname.startsWith("/appointments") ||
		pathname.startsWith("/reports");

	const currentRailLinks = isServicesSection ? servicesRailLinks : businessRailLinks;

	const isActive = (path) => {
		// Check if current pathname starts with the link path
		return pathname.startsWith(path);
	};

	return (
        <nav aria-label="Sections" className="icon-rail">
            <Link
                aria-label="St. Thomas UHC Eye Clinic home"
                className="mb-3 flex size-8 items-center justify-center rounded-lg opacity-90"
                href="/overview">
				<LogoIcon />
			</Link>
            {currentRailLinks.map((item) => {
				const active = isActive(item.path);
				return (
					<Tooltip delay={0} key={item.title}>
						<TooltipTrigger
                            delay={0}
                            render={
								<Link
                                    aria-current={active ? "page" : undefined}
                                    className={cn(
										"flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground [&_svg]:size-[18px]",
										active &&
											"bg-sidebar-accent text-sidebar-accent-foreground"
									)}
                                    href={item.path} />
						}>{item.icon}</TooltipTrigger>
						<TooltipContent side="right">{item.title}</TooltipContent>
					</Tooltip>
				);
			})}
        </nav>
    );
}
