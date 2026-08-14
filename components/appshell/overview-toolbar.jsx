import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { collaborators } from "@/components/appshell/overview-shared";
import { DownloadIcon, PlusIcon, Share2Icon } from "lucide-react";

export function OverviewToolbar() {
	return (
		<div className="flex flex-col gap-3">
			<div className="flex flex-wrap items-center justify-end gap-3">
				<span className="text-sm text-muted-foreground">Last updated at 14:25</span>
				<div className="flex -space-x-2">
					{collaborators.map((initial, index) => (
						<Avatar className="size-6 ring-2 ring-background" key={`${initial}-${index}`}>
							<AvatarFallback className="text-[10px]">{initial}</AvatarFallback>
						</Avatar>
					))}
				</div>
				<Button className="gap-1.5" size="sm" variant="outline">
					<Share2Icon />
					Share
				</Button>
			</div>
			<div className="flex flex-wrap items-center justify-end gap-2">
				<Button className="gap-1.5" size="sm" variant="outline">
					<DownloadIcon />
					Export
				</Button>
				<Button
					className="gap-1.5 bg-brand text-brand-foreground hover:bg-brand/90"
					size="sm">
					<PlusIcon />
					New Contract
				</Button>
			</div>
		</div>
	);
}
