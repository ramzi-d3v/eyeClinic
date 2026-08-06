import { formatInteger } from "@/components/formater";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Table,
	TableBody,
	TableCaption,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { ArrowRightIcon } from "lucide-react";

const defaultRows = [
    { path: "Comprehensive eye exam", visits: 2840, delta: 6.2 },
    { path: "Contact lens fitting", visits: 1120, delta: 14.1 },
    { path: "Cataract assessment", visits: 860, delta: -3.4 },
    { path: "Glaucoma screening", visits: 705, delta: 8.7 },
    { path: "Paediatric vision test", visits: 430, delta: 2.9 }
];

export function TopPages({
	columnLabel = "Service",
	description = "Most booked services in the last 12 months.",
	rows = defaultRows,
	title = "Top services",
	valueLabel = "Bookings",
}) {
	return (
        <Card className="relative md:col-span-2 dark:bg-transparent">
            <CardHeader>
				<CardTitle className="text-balance">{title}</CardTitle>
				<CardDescription className="text-pretty">{description}</CardDescription>
			</CardHeader>
            <CardContent className="mask-b-from-50% mask-b-to-100% p-0 pb-2">
				<Table className="border-t">
					<TableCaption className="sr-only">
						{title} ranked by volume, with year-over-year change.
					</TableCaption>
					<TableHeader>
						<TableRow>
							<TableHead className="pl-6" scope="col">
								{columnLabel}
							</TableHead>
							<TableHead className="text-end tabular-nums" scope="col">
								{valueLabel}
							</TableHead>
							<TableHead className="pr-6 text-end" scope="col">
								Change
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{rows.map((row) => (
							<TableRow className="hover:bg-transparent" key={row.path}>
								<TableCell className="max-w-[200px] truncate pl-6 font-medium">
									<span className="text-xs">{row.path}</span>
								</TableCell>
								<TableCell className="text-end text-muted-foreground text-xs tabular-nums">
									{formatInteger(row.visits)}
								</TableCell>
								<TableCell className="pr-6 text-end text-muted-foreground text-xs">
									<span className="tabular-nums">
										{row.delta > 0 ? "+" : ""}
										{row.delta}%
									</span>
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</CardContent>

            <div
                className="mask-t-from-30% absolute inset-x-0 bottom-0 flex h-1/5 items-center justify-center bg-background">
				<Button
                    className="relative"
                    variant="ghost"
                    render={<a href="#" />}
                    nativeButton={false}>View All
                						<ArrowRightIcon aria-hidden="true" /></Button>
			</div>
        </Card>
    );
}
