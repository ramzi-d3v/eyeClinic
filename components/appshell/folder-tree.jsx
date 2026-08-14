"use client";

import * as React from "react";
import Link from "next/link";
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

function hasActiveDescendant(node) {
	return (
		!!node.isActive ||
		!!node.defaultOpen ||
		!!node.children?.some((child) => hasActiveDescendant(child))
	);
}

function TreeNode({ node }) {
	const branch = !!node.children?.length;
	// Controlled rather than a CSS state variant: a `group` on the item also
	// matches ancestor branches, so nested chevrons flipped with their parent.
	const [open, setOpen] = React.useState(() => hasActiveDescendant(node));

	if (!branch) {
		return (
            <SidebarMenuItem>
                <SidebarMenuButton
                    className="gap-2 ps-2"
                    isActive={node.isActive}
                    render={<Link href={node.path} />}><div className="size-1.5 rounded-full bg-primary opacity-50" /><span className="truncate">{node.title}</span>{node.count != null && <TreeCount value={node.count} />}</SidebarMenuButton>
            </SidebarMenuItem>
        );
	}

	return (
        <Collapsible
            onOpenChange={setOpen}
            open={open}
            render={<SidebarMenuItem />}>
            <CollapsibleTrigger
                render={
					<SidebarMenuButton className="gap-1.5 ps-1" isActive={node.isActive} />
				}><ChevronDownIcon
                    className={cn(
						"size-3.5 shrink-0 text-primary transition-transform duration-200",
						open && "rotate-180"
					)} />{open ? <FolderOpenIcon className="text-primary" /> : <FolderIcon className="text-primary" />}<span className="truncate">{node.title}</span>{node.count != null && <TreeCount value={node.count} />}</CollapsibleTrigger>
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
