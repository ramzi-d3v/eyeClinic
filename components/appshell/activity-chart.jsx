"use client";

import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { weeklyActivity } from "@/components/appshell/overview-shared";

const chartConfig = {
	value: { label: "Contracts", color: "var(--muted-foreground)" },
};

export function ActivityChart() {
	return (
		<div className="flex flex-col gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
			<div className="flex items-center justify-between">
				<span className="font-heading text-base font-medium">Activity</span>
				<Select defaultValue="Weekly">
					<SelectTrigger className="w-28" size="sm">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="Weekly">Weekly</SelectItem>
						<SelectItem value="Monthly">Monthly</SelectItem>
						<SelectItem value="Yearly">Yearly</SelectItem>
					</SelectContent>
				</Select>
			</div>
			<ChartContainer className="h-56 w-full" config={chartConfig}>
				<BarChart data={weeklyActivity} margin={{ left: -16, right: 8, top: 8 }}>
					<CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
					<XAxis
						axisLine={false}
						dataKey="day"
						tickLine={false}
						tickMargin={10}
					/>
					<YAxis
						axisLine={false}
						tickCount={6}
						tickLine={false}
						tickMargin={8}
						width={44}
					/>
					<ChartTooltip content={<ChartTooltipContent />} cursor={false} />
					{/* the enter animation stalls when the responsive container
					    resizes on first paint, leaving the bars near-zero height */}
					<Bar dataKey="value" isAnimationActive={false} radius={[6, 6, 4, 4]}>
						{weeklyActivity.map((entry) => (
							<Cell
								fill={entry.highlight ? "var(--brand)" : "var(--muted-foreground)"}
								fillOpacity={entry.highlight ? 1 : 0.35}
								key={entry.day}
							/>
						))}
					</Bar>
				</BarChart>
			</ChartContainer>
		</div>
	);
}
