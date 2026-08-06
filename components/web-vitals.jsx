import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Delta, DeltaIcon, DeltaValue } from "@/components/delta";

const defaultVitals = [{
    label: "Wait time",
    name: "Check-in to consultation",
    value: "14 min",
    delta: 3,
    deltaLabel: "shorter vs prior month",
    suffix: " min",
}, {
    label: "Consultation",
    name: "Average time with clinician",
    value: "22 min",
    delta: 2,
    deltaLabel: "longer vs prior month",
    suffix: " min",
}, {
    label: "No-show rate",
    name: "Booked appointments missed",
    value: "4.8%",
    delta: 1.2,
    deltaLabel: "lower vs prior month",
    suffix: "%",
}];

export function WebVitals({
	description = "Operational averages across all completed visits.",
	title = "Clinic performance",
	vitals = defaultVitals,
}) {
	return (
        <Card className="md:col-span-2 lg:col-span-4 dark:bg-transparent">
            <CardHeader className="border-b">
				<CardTitle className="text-balance">{title}</CardTitle>
				<CardDescription className="text-pretty">{description}</CardDescription>
			</CardHeader>
            <CardContent>
				<ul className="grid gap-6 sm:grid-cols-3">
					{vitals.map((v) => (
						<li className="flex flex-col gap-1" key={v.label}>
							<p className="text-pretty font-medium text-sm">{v.label}</p>
							<p className="text-pretty text-muted-foreground text-xs">
								{v.name}
							</p>
							<p className="text-balance font-semibold text-2xl tabular-nums">
								{v.value}
							</p>
							<div
                                className="flex items-center gap-1.5 text-pretty text-muted-foreground text-xs">
								<Delta value={v.delta} variant="default">
									<DeltaIcon />
									<DeltaValue suffix={v.suffix} />
								</Delta>
								<span>{v.deltaLabel}</span>
							</div>
						</li>
					))}
				</ul>
			</CardContent>
        </Card>
    );
}
