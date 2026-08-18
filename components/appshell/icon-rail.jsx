"use client";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { LogoIcon } from "@/components/appshell/logo";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { servicesRailLinks, businessRailLinks } from "@/components/appshell/knowledge-shared";
import { cn } from "@/lib/utils";

export function IconRail() {
	const pathname = usePathname();
	const router = useRouter();

	// Determine which railLinks to show based on current path
	const isServicesSection = pathname.startsWith("/services");
	const currentRailLinks = isServicesSection ? servicesRailLinks : businessRailLinks;

	const isActive = (path) => {
		if (path === "/services") return pathname === "/services";
		if (path === "/shop") return pathname === "/shop" || pathname === "/shop/";
		return pathname.startsWith(path);
	};

	// Crossing between the Shop and Services dashboards swaps the whole
	// sidebar and rail, so confirm it first rather than moving on a stray
	// click. Moves within one dashboard navigate straight away.
	const handleNavigate = (targetPath) => {
		const leavingSection = isServicesSection
			? targetPath.startsWith("/shop")
			: targetPath.startsWith("/services");

		if (!leavingSection) {
			router.push(targetPath);
			return;
		}

		const targetSection = isServicesSection ? "Shop" : "Services";

		toast("Switch dashboard?", {
			description: `This leaves ${isServicesSection ? "Services" : "Shop"} and opens ${targetSection}.`,
			action: {
				label: "Switch",
				onClick: () => router.push(targetPath),
			},
			cancel: {
				label: "Cancel",
				onClick: () => {},
			},
		});
	};

	return (
        <nav aria-label="Sections" className="icon-rail">
            <Link
                aria-label="St. Thomas UHC Eye Clinic home"
                className="mb-3 flex size-8 items-center justify-center rounded-lg opacity-90"
                href="/">
				<LogoIcon />
			</Link>
            {currentRailLinks.map((item) => {
				const active = isActive(item.path);
				return (
					<Tooltip delay={0} key={item.title}>
						<TooltipTrigger
                            delay={0}
                            render={
								<button
                                    type="button"
                                    aria-current={active ? "page" : undefined}
                                    className={cn(
										"flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground [&_svg]:size-[18px]",
										active &&
											"bg-sidebar-accent text-sidebar-accent-foreground"
									)}
                                    onClick={() => handleNavigate(item.path)} />
						}>{item.icon}</TooltipTrigger>
						<TooltipContent side="right">{item.title}</TooltipContent>
					</Tooltip>
				);
			})}
        </nav>
    );
}
