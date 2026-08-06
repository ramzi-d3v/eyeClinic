"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import { StatusIndicator } from "@/components/indicator";
import { Delta, DeltaIcon, DeltaValue } from "@/components/delta";
import {
	ShareBarList,
	ShareBarListContent,
	ShareBarListFill,
	ShareBarListItem,
	ShareBarListLabel,
	ShareBarListValue,
} from "@/components/share-bar-list";

const defaultAreas = [
    { label: "Waiting room", share: 52 },
    { label: "In consultation", share: 35 },
    { label: "Optical / dispensing", share: 13 }
];

export function OnlineNow({
	areas = defaultAreas,
	delta = 11.5,
	label = "patients in clinic",
	tooltip = "Checked in and not yet departed.",
	value = "23",
}) {
	return (
        <Card className="gap-0 pb-0 md:col-span-2 lg:col-span-1 dark:bg-transparent">
            <CardHeader className="flex flex-row items-start justify-between gap-3 border-b">
				<div className="flex min-w-0 flex-col gap-0">
					<CardTitle className="font-mono text-2xl tabular-nums">{value}</CardTitle>
					<CardDescription>
						<Tooltip>
							<TooltipTrigger
                                render={<Button
                                    className={cn(
                                        "cursor-help px-1 py-px font-normal text-muted-foreground",
                                        "hover:underline-0"
                                    )}
                                    type="button"
                                    variant="link" />}><StatusIndicator /><span>{label}</span></TooltipTrigger>
							<TooltipContent side="bottom">{tooltip}</TooltipContent>
						</Tooltip>
					</CardDescription>
				</div>
				<Delta value={delta} variant="badge">
					<DeltaIcon variant="trend" />
					<DeltaValue suffix="%" />
				</Delta>
			</CardHeader>
            <CardContent className={cn("relative flex h-full items-center px-0 py-2")}>
				<ShareBarList>
					{areas.map((d) => (
						<ShareBarListItem key={d.label} value={d.share}>
							<ShareBarListContent>
								<ShareBarListLabel>{d.label}</ShareBarListLabel>
								<ShareBarListValue>{d.share}%</ShareBarListValue>
							</ShareBarListContent>
							<ShareBarListFill data-online-bar />
						</ShareBarListItem>
					))}
				</ShareBarList>
			</CardContent>
        </Card>
    );
}
