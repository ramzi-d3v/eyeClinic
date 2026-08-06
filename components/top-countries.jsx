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

// Repurposed from the block's "top countries" card — a single clinic has no
// meaningful country split, so this tracks recorded diagnoses instead and the
// flag column is gone.
const defaultRows = [
    { condition: "Myopia", cases: 1840, delta: 5.2 },
    { condition: "Cataract", cases: 962, delta: 8.1 },
    { condition: "Dry eye syndrome", cases: 745, delta: -1.4 },
    { condition: "Astigmatism", cases: 690, delta: 3.6 },
    { condition: "Glaucoma", cases: 418, delta: 0.9 },
    { condition: "Conjunctivitis", cases: 276, delta: 12.2 }
];

export function TopCountries({
	columnLabel = "Condition",
	description = "Most recorded diagnoses in the last 12 months.",
	rows = defaultRows,
	title = "Top diagnoses",
	valueLabel = "Cases",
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
						{title} ranked by count, with year-over-year change.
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
							<TableRow className="hover:bg-transparent" key={row.condition}>
								<TableCell className="max-w-[220px] truncate pl-6 font-medium">
									<span className="text-xs">{row.condition}</span>
								</TableCell>
								<TableCell className="text-end text-muted-foreground text-xs tabular-nums">
									{formatInteger(row.cases)}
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
