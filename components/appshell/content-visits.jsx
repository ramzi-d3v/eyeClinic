import { Button } from "@/components/ui/button";
import { ChevronDownIcon } from "lucide-react";

export function ContentVisits() {
	return (
		<div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
			<div className="flex flex-col gap-1">
				<span className="text-sm text-muted-foreground">Content visits</span>
				<span className="flex items-baseline gap-2">
					<span className="font-heading text-2xl font-semibold tabular-nums">
						102.45M
					</span>
					<span className="text-xs text-muted-foreground">vs last month</span>
				</span>
			</div>
			<Button className="gap-1.5" size="sm" variant="outline">
				Filters
				<ChevronDownIcon className="text-muted-foreground" />
			</Button>
		</div>
	);
}
