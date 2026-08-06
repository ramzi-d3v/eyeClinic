import { cn } from "@/lib/utils";

// Small squares standing in for the source app each file came from.
const appBadges = {
	drive: { label: "Drive", className: "bg-[#4285f4]", glyph: "▲" },
	notion: { label: "Notion", className: "bg-foreground text-background", glyph: "N" },
	slack: { label: "Slack", className: "bg-[#611f69]", glyph: "#" },
	figma: { label: "Figma", className: "bg-[#f24e1e]", glyph: "F" },
	word: { label: "Word", className: "bg-[#2b579a]", glyph: "W" },
	pdf: { label: "PDF", className: "bg-[#d93025]", glyph: "P" },
};

function FolderArt() {
	return (
		<svg
			aria-hidden="true"
			className="h-20 w-28"
			fill="none"
			viewBox="0 0 112 80"
			xmlns="http://www.w3.org/2000/svg">
			{/* back panel of the folder */}
			<path
				className="fill-muted-foreground/25"
				d="M4 16a6 6 0 0 1 6-6h28l8 8h56a6 6 0 0 1 6 6v46a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V16Z"
			/>
			{/* sheet of paper peeking out */}
			<g transform="rotate(-8 56 36)">
				<rect height="44" fill="#fff" rx="3" width="32" x="40" y="6" />
				<rect fill="#1f2124" height="3" rx="1.5" width="20" x="46" y="14" />
				<rect fill="#c9ccd1" height="3" rx="1.5" width="15" x="46" y="21" />
				<rect fill="#c9ccd1" height="3" rx="1.5" width="18" x="46" y="28" />
			</g>
			{/* front flap */}
			<path
				className="fill-muted-foreground/45"
				d="M4 34a6 6 0 0 1 6-6h92a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V34Z"
			/>
		</svg>
	);
}

export function FolderCard({ folder }) {
	return (
		<a
			className="group flex flex-col gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-ring/40 hover:bg-accent"
			href={folder.path}>
			<div className="flex items-end justify-center pt-2">
				<FolderArt />
			</div>
			<div className="flex items-center gap-1">
				{folder.apps.map((app) => {
					const badge = appBadges[app];
					return (
						<span
							className={cn(
								"flex size-5 items-center justify-center rounded-[5px] text-[10px] leading-none font-bold text-white ring-2 ring-card",
								badge.className
							)}
							key={app}
							title={badge.label}>
							{badge.glyph}
						</span>
					);
				})}
			</div>
			<div className="flex flex-col gap-0.5">
				<span className="truncate text-sm font-medium">{folder.title}</span>
				<span className="text-xs text-muted-foreground">
					{folder.fileCount} Files
				</span>
			</div>
		</a>
	);
}
