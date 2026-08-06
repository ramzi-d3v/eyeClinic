"use client";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	ShareBarList,
	ShareBarListContent,
	ShareBarListFill,
	ShareBarListItem,
	ShareBarListLabel,
	ShareBarListValue,
} from "@/components/share-bar-list";

const defaultItems = [
    { label: "Routine eye exam", share: 46 },
    { label: "Follow-up", share: 24 },
    { label: "Contact lens", share: 14 },
    { label: "Surgical consult", share: 11 },
    { label: "Emergency", share: 5 }
];

export function BrowserShare({
	description = "Share of appointments by visit reason.",
	items = defaultItems,
	title = "Appointment types",
}) {
	return (
        <Card className="dark:bg-transparent">
            <CardHeader className="border-b">
				<CardTitle className="text-balance">{title}</CardTitle>
				<CardDescription className="text-pretty">{description}</CardDescription>
			</CardHeader>
            <CardContent className="p-0 py-1">
				<ShareBarList aria-label={title}>
					{items.map((row) => (
						<ShareBarListItem key={row.label} value={row.share}>
							<ShareBarListContent>
								<ShareBarListLabel>{row.label}</ShareBarListLabel>
								<ShareBarListValue>{row.share}%</ShareBarListValue>
							</ShareBarListContent>
							<ShareBarListFill />
						</ShareBarListItem>
					))}
				</ShareBarList>
			</CardContent>
        </Card>
    );
}
