"use client";

// Mirrors the actual URL in the header: every path segment becomes a crumb
// with a folder icon (matching the sidebar's own folder-tree.jsx look), the
// last one rendered as the current page instead of a link. Fully generic —
// works for any depth (/services, /services/overview, /inventory/medical/id)
// without hardcoding routes, so new pages just show up correctly.
import * as React from "react";
import { usePathname } from "next/navigation";
import {
	Breadcrumb,
	BreadcrumbList,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { businesses } from "@/components/appshell/business-shared";
import { cn } from "@/lib/utils";
import { FolderIcon } from "lucide-react";

// "eye-exams" -> "Eye Exams", "patient-records" -> "Patient Records"
function humanize(segment) {
	return segment.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

// A record id (uuid, Firestore doc id, numeric pk) rather than a route
// word — shown as-is in monospace instead of being title-cased.
function isIdLike(segment) {
	return /^\d+$/.test(segment) || /^[a-z0-9]{12,}$/i.test(segment);
}

export function AppBreadcrumbs() {
	const pathname = usePathname();
	const segments = React.useMemo(
		() => pathname.split("/").filter(Boolean),
		[pathname]
	);

	if (segments.length === 0) return null;

	let href = "";

	return (
        <Breadcrumb>
            <BreadcrumbList className="flex-nowrap">
				{segments.map((segment, index) => {
					href += `/${segment}`;
					const isLast = index === segments.length - 1;
					const business = businesses.find((b) => b.href === href);
					const id = isIdLike(segment);
					const label = id ? segment : humanize(segment);
					const icon = business ? (
						business.icon
					) : (
						<FolderIcon className="text-muted-foreground" />
					);

					return (
						<React.Fragment key={href}>
							<BreadcrumbItem>
								{isLast ? (
									<BreadcrumbPage
                                        className={cn(
											"flex items-center gap-1.5 font-medium [&>svg]:size-3.5",
											id && "font-mono text-xs"
										)}>
										{icon}
										{label}
									</BreadcrumbPage>
								) : (
									<BreadcrumbLink
                                        className={cn(
											"flex items-center gap-1.5 [&>svg]:size-3.5",
											id && "font-mono text-xs"
										)}
                                        render={<a href={href} />}>
										{icon}
										{label}
									</BreadcrumbLink>
								)}
							</BreadcrumbItem>
							{!isLast && <BreadcrumbSeparator />}
						</React.Fragment>
					);
				})}
			</BreadcrumbList>
        </Breadcrumb>
    );
}
