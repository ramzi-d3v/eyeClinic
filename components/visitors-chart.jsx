"use client";

import { useId } from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { formatInteger } from "@/components/formater";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Delta, DeltaIcon, DeltaValue } from "@/components/delta";

const defaultData = [
	{ month: "January", patients: 412 },
	{ month: "February", patients: 468 },
	{ month: "March", patients: 521 },
	{ month: "April", patients: 495 },
	{ month: "May", patients: 604 },
	{ month: "June", patients: 638 },
	{ month: "July", patients: 572 },
	{ month: "August", patients: 691 },
	{ month: "September", patients: 655 },
	{ month: "October", patients: 724 },
	{ month: "November", patients: 782 },
	{ month: "December", patients: 546 },
];

// Props let each business dashboard supply its own series while sharing this
// one component; the defaults keep the clinic-wide overview working as-is.
export function VisitorsChart({
	data = defaultData,
	delta = 9.4,
	description = "Patients seen in the last 12 months.",
	label = "Patients",
}) {
	const gradientId = `patients-area-${useId().replace(/:/g, "")}`;
	const total = data.reduce((sum, row) => sum + row.patients, 0);
	const chartConfig = { patients: { label, color: "var(--chart-2)" } };

	return (
        <Card className="md:col-span-2 lg:col-span-3 dark:bg-transparent">
            <CardHeader className="flex flex-row items-start justify-between">
				<div className="flex flex-col gap-1.5">
					<CardTitle className="font-mono text-2xl tabular-nums">
						{formatInteger(total)}
					</CardTitle>
					<CardDescription className="text-pretty">{description}</CardDescription>
				</div>
				<Delta value={delta} variant="badge">
					<DeltaIcon variant="trend" />
					<DeltaValue suffix="%" />
					<span>vs prior 12 months</span>
				</Delta>
			</CardHeader>
            <CardContent>
				<ChartContainer className="aspect-auto h-60 w-full" config={chartConfig}>
					<AreaChart
                        accessibilityLayer
                        data={data}
                        margin={{
							left: 12,
							right: 12,
						}}>
						<defs>
							<linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
								<stop offset="0%" stopColor="var(--color-patients)" stopOpacity={0.35} />
								<stop offset="100%" stopColor="var(--color-patients)" stopOpacity={0} />
							</linearGradient>
						</defs>
						<CartesianGrid vertical={false} />
						<XAxis
                            axisLine={false}
                            dataKey="month"
                            tickFormatter={(value) => String(value).slice(0, 3)}
                            tickLine={false}
                            tickMargin={8} />
						<ChartTooltip
                            content={<ChartTooltipContent indicator="dashed" />}
                            cursor={{
								stroke: "var(--color-patients)",
								strokeDasharray: "3 3",
								strokeLinecap: "round",
							}}
                            wrapperStyle={{ outline: "none" }} />
						<Area
                            dataKey="patients"
                            dot={{
								fill: "var(--color-patients)",
								r: 2.5,
								strokeWidth: 2,
							}}
                            fill={`url(#${gradientId})`}
                            isAnimationActive={false}
                            name={chartConfig.patients.label}
                            stroke="var(--color-patients)"
                            strokeWidth={2}
                            type="linear" />
					</AreaChart>
				</ChartContainer>
			</CardContent>
        </Card>
    );
}
