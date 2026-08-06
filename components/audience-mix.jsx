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

const defaultSegments = [
    { label: "Returning patients", share: 58 },
    { label: "New patients", share: 33 },
    { label: "Referred in", share: 9 }
];

export function AudienceMix({
	description = "Visit split by patient type in the last 12 months.",
	segments = defaultSegments,
	title = "Patient mix",
}) {
	return (
        <Card className="dark:bg-transparent">
            <CardHeader className="border-b">
				<CardTitle className="text-balance">{title}</CardTitle>
				<CardDescription className="text-pretty">{description}</CardDescription>
			</CardHeader>
            <CardContent className="p-0 py-1">
				<ShareBarList aria-label="Patient segments by share of visits">
					{segments.map((row) => (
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
