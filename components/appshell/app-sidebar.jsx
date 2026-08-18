"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarGroup,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "@/components/ui/sidebar";
import { FolderTree } from "@/components/appshell/folder-tree";
import { footerNavLinks } from "@/components/appshell/app-shared";
import { cn } from "@/lib/utils";
import { PanelLeftIcon, PlusIcon, SearchIcon, TagIcon } from "lucide-react";

const views = ["Folders", "Tags"];

function ViewSwitcher({ value, onValueChange }) {
	return (
		<div
			className="flex gap-1 rounded-lg bg-muted p-1"
			role="tablist"
			aria-label="Browse knowledge base by">
			{views.map((view) => (
				<button
					aria-selected={value === view}
					className={cn(
						"flex-1 rounded-md px-3 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
						value === view && "bg-background text-foreground shadow-sm"
					)}
					key={view}
					onClick={() => onValueChange(view)}
					role="tab"
					type="button">
					{view}
				</button>
			))}
		</div>
	);
}

export function AppSidebar({
	title = "Clinical Records",
	nodes: folderTree,
	tags,
}) {
	const pathname = usePathname();
	const [view, setView] = React.useState("Folders");
	const [query, setQuery] = React.useState("");
	const { toggleSidebar, open, isMobile } = useSidebar();

	// The panel is fixed-positioned, so it has to clear the icon rail itself.
	// Inline styles beat the component's own `left` utilities in every state.
	const railOffset = isMobile
		? undefined
		: { left: open ? "var(--rail-width)" : "calc(var(--sidebar-width) * -1)" };

	const nodes = React.useMemo(() => {
		const needle = query.trim().toLowerCase();
		if (!needle) return folderTree;

		// Keep a branch when it matches, or when any descendant matches.
		const filter = (list) =>
			list.flatMap((node) => {
				const children = node.children ? filter(node.children) : undefined;
				if (node.title.toLowerCase().includes(needle)) return [node];
				if (children?.length) return [{ ...node, children }];
				return [];
			});

		return filter(folderTree);
	}, [query, folderTree]);

	const visibleTags = React.useMemo(() => {
		const needle = query.trim().toLowerCase();
		if (!needle) return tags;
		return tags.filter((tag) => tag.title.toLowerCase().includes(needle));
	}, [query, tags]);

	return (
        <Sidebar collapsible="offcanvas" style={railOffset}>
            <SidebarHeader className="gap-3">
				<div className="flex h-8 items-center justify-between">
					<span className="text-sm font-medium">{title}</span>
					{/* <div className="flex items-center gap-0.5">
						<Button
                            aria-label="New folder"
                            className="size-7"
                            size="icon-sm"
                            variant="ghost">
							<PlusIcon />
						</Button>
						<Button
                            aria-label="Collapse panel"
                            className="size-7"
                            onClick={toggleSidebar}
                            size="icon-sm"
                            variant="ghost">
							<PanelLeftIcon />
						</Button>
					</div> */}
				</div>
				<div className="relative">
					<SearchIcon
                        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
					<Input
                        aria-label="Search knowledge base"
                        className="pl-8"
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search..."
                        value={query} />
				</div>
				<ViewSwitcher onValueChange={setView} value={view} />
			</SidebarHeader>
            <SidebarContent>
				<SidebarGroup>
					{view === "Folders" ? (
						<FolderTree nodes={nodes} />
					) : (
						<SidebarMenu>
							{visibleTags.map((tag) => {
								const href = tag.path || "/services";
								const isCurrent = pathname === tag.path;
								return (
									<SidebarMenuItem key={tag.title}>
										<SidebarMenuButton
											className="gap-2"
											isActive={isCurrent}
											render={<Link href={href} />}
										>
											<TagIcon className="text-primary size-4" />
											<span className="truncate">{tag.title}</span>
											{tag.count != null && (
												<span className="ml-auto rounded-md bg-muted px-1.5 py-0.5 text-[11px] leading-none font-medium tabular-nums text-muted-foreground">
													{tag.count}
												</span>
											)}
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					)}
				</SidebarGroup>
			</SidebarContent>
            <SidebarFooter>
				<SidebarMenu>
					{footerNavLinks.map((item) => (
						<SidebarMenuItem key={item.title}>
							<SidebarMenuButton
                                className="text-muted-foreground"
                                size="sm"
                                render={<Link href={item.path} />}>{item.icon}<span>{item.title}</span></SidebarMenuButton>
						</SidebarMenuItem>
					))}
				</SidebarMenu>
			</SidebarFooter>
        </Sidebar>
    );
}
