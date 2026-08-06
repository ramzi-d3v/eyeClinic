"use client";

import { formatCompactNumber } from "@/components/formater";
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

const defaultRows = [
    { source: "Walk-in", bookings: 2410 },
    { source: "Online booking", bookings: 1980 },
    { source: "GP referral", bookings: 1240 },
    { source: "Phone", bookings: 870 },
    { source: "Follow-up recall", bookings: 640 }
];

export function TrafficSourcesChart({
	description = "How appointments were booked in the last 12 months.",
	rows = defaultRows,
	title = "Bookings by source",
}) {
	const maxBookings = Math.max(...rows.map((d) => d.bookings));

	const barWidthPercent = (bookings) =>
		maxBookings <= 0 ? 0 : (bookings / maxBookings) * 75;
	return (
        <Card className="dark:bg-transparent">
            <CardHeader className="border-b">
				<CardTitle className="text-balance">{title}</CardTitle>
				<CardDescription className="text-pretty">{description}</CardDescription>
			</CardHeader>
            <CardContent className="p-0 py-1">
				<ShareBarList aria-label={title}>
					{rows.map((row) => (
						<ShareBarListItem key={row.source} value={barWidthPercent(row.bookings)}>
							<ShareBarListContent>
								<ShareBarListLabel>{row.source}</ShareBarListLabel>
								<ShareBarListValue>
									{formatCompactNumber(row.bookings)}
								</ShareBarListValue>
							</ShareBarListContent>
							<ShareBarListFill />
						</ShareBarListItem>
					))}
				</ShareBarList>
			</CardContent>
        </Card>
    );
}
