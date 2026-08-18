"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { ChevronDownIcon, FolderIcon, FolderOpenIcon } from "lucide-react";

function hasActiveDescendant(node, pathname) {
	if (node.path === pathname) return true;
	if (node.defaultOpen) return true;
	return !!node.children?.some((child) => hasActiveDescendant(child, pathname));
}

function TreeNode({ node }) {
	const pathname = usePathname();
	const branch = !!node.children?.length;
	const isCurrent = pathname === node.path;
	const [open, setOpen] = React.useState(() => hasActiveDescendant(node, pathname));

	React.useEffect(() => {
		if (hasActiveDescendant(node, pathname)) {
			setOpen(true);
		}
	}, [node, pathname]);

	if (!branch) {
		return (
            <SidebarMenuItem>
                <SidebarMenuButton
                    className="gap-2 ps-2"
                    isActive={isCurrent}
                    render={<Link href={node.path} />}><div className={cn("size-1.5 rounded-full bg-primary", isCurrent ? "opacity-100" : "opacity-40")} /><span className="truncate">{node.title}</span>{node.count != null && <TreeCount value={node.count} />}</SidebarMenuButton>
            </SidebarMenuItem>
        );
	}

	// The chevron is its own toggle button; the folder icon + label is a real
	// link to node.path — so clicking the folder name navigates there (e.g.
	// "Items" -> /shop/items) while the chevron just expands/collapses.
	return (
        <Collapsible
            onOpenChange={setOpen}
            open={open}
            render={<SidebarMenuItem />}>
            <SidebarMenuButton className="gap-1 ps-1" isActive={isCurrent} render={<div />}>
				<CollapsibleTrigger
					render={
						<button
							type="button"
							aria-label={open ? "Collapse" : "Expand"}
							className="flex shrink-0 items-center justify-center rounded p-0.5 hover:bg-sidebar-accent"
						/>
					}>
					<ChevronDownIcon
						className={cn(
							"size-3.5 shrink-0 text-primary transition-transform duration-200",
							open && "rotate-180"
						)} />
				</CollapsibleTrigger>
				<Link href={node.path} className="flex min-w-0 flex-1 items-center gap-1.5">
					{open ? <FolderOpenIcon className="text-primary" /> : <FolderIcon className="text-primary" />}
					<span className="truncate">{node.title}</span>
					{node.count != null && <TreeCount value={node.count} />}
				</Link>
			</SidebarMenuButton>
            <CollapsibleContent>
				{/* tree-branch draws the vertical rail plus a curved elbow per child */}
				<SidebarMenu className="tree-branch">
					{node.children.map((child) => (
						<TreeNode key={child.title} node={child} />
					))}
				</SidebarMenu>
			</CollapsibleContent>
        </Collapsible>
    );
}

function TreeCount({ value }) {
	return (
		<span
			className={cn(
				"ml-auto rounded-md bg-muted px-1.5 py-0.5 text-[11px] leading-none font-medium tabular-nums text-muted-foreground"
			)}>
			{value}
		</span>
	);
}

export function FolderTree({ nodes }) {
	// Sort nodes so that branches (with children) come first, leaves (without children) come last
	const sortedNodes = React.useMemo(() => {
		const branches = nodes.filter((node) => !!node.children?.length);
		const leaves = nodes.filter((node) => !node.children?.length);
		return [...branches, ...leaves];
	}, [nodes]);

	return (
		<SidebarMenu>
			{sortedNodes.map((node) => (
				<TreeNode key={node.title} node={node} />
			))}
		</SidebarMenu>
	);
}
