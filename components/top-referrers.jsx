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
    { host: "St. Thomas Family Practice", referrals: 312 },
    { host: "Riverside Medical Centre", referrals: 248 },
    { host: "Grace Community Clinic", referrals: 176 },
    { host: "Northgate Paediatrics", referrals: 121 },
    { host: "Lakeside GP Surgery", referrals: 94 }
];

export function TopReferrers({
	columnLabel = "Practice",
	description = "Practices sending the most patient referrals.",
	rows = defaultRows,
	title = "Referring practices",
	valueLabel = "Referrals",
}) {
	return (
        <Card className="relative dark:bg-transparent">
            <CardHeader>
				<CardTitle className="text-balance">{title}</CardTitle>
				<CardDescription className="text-pretty">{description}</CardDescription>
			</CardHeader>
            <CardContent className="mask-b-from-50% mask-b-to-100% p-0 pb-2">
				<Table className="border-t">
					<TableCaption className="sr-only">{description}</TableCaption>
					<TableHeader>
						<TableRow>
							<TableHead className="pl-6" scope="col">
								{columnLabel}
							</TableHead>
							<TableHead className="pr-6 text-end tabular-nums" scope="col">
								{valueLabel}
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{rows.map((row) => (
							<TableRow className="hover:bg-transparent" key={row.host}>
								<TableCell className="max-w-[220px] truncate pl-6 font-medium">
									<span className="text-xs">{row.host}</span>
								</TableCell>
								<TableCell className="pr-6 text-end text-muted-foreground text-xs tabular-nums">
									{formatInteger(row.referrals)}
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
