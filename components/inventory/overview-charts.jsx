"use client";

import * as React from "react";
import { IconCalendar, IconTrendingUp, IconTrendingDown } from "@tabler/icons-react";
import { useInventory } from "@/lib/inventory-store";
import { useMedicationBatches } from "@/lib/medication-batches-store";
import { Gauge } from "@/components/charts/gauge";
import { BarChart } from "@/components/charts/bar-chart";
import { Bar } from "@/components/charts/bar";
import { BarXAxis } from "@/components/charts/bar-x-axis";
import { BarYAxis } from "@/components/charts/bar-y-axis";
import { LineChart, Line } from "@/components/charts/line-chart";
import { XAxis } from "@/components/charts/x-axis";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { cn, formatMoney } from "@/lib/utils";

const CATEGORY_LABELS = {
	Sunglasses: "Glasses",
	Frame: "Frames",
	Spectacles: "Spectacles",
	Lens: "Lenses",
	"Contact lens": "Contacts",
};

// Firestore Timestamp, ISO string, or a JS Date — every store on this page
// stamps its own way, so anything reading a date needs the same three-way
// conversion.
function toMillis(value) {
	if (!value) return null;
	if (typeof value.toMillis === "function") return value.toMillis();
	const d = new Date(value);
	return Number.isNaN(d.getTime()) ? null : d.getTime();
}

const money = (n) => formatMoney(Math.abs(n));

const RANGE_PRESETS = [
	{ key: "7d", label: "7D", days: 7 },
	{ key: "30d", label: "30D", days: 30 },
	{ key: "3m", label: "3M", days: 90 },
];

function startOfDay(date) {
	const d = new Date(date);
	d.setHours(0, 0, 0, 0);
	return d;
}

function endOfDay(date) {
	const d = new Date(date);
	d.setHours(23, 59, 59, 999);
	return d;
}

function presetRange(days) {
	const end = endOfDay(new Date());
	const start = startOfDay(new Date());
	start.setDate(start.getDate() - (days - 1));
	return { start, end };
}

/**
 * Shared 7D / 30D / 3M + custom-range control. Lifted out so the value
 * chart and anything else added later filter the same way instead of each
 * growing their own copy.
 */
function RangeFilter({ preset, onPresetChange, customRange, onCustomRangeChange }) {
	const [open, setOpen] = React.useState(false);

	const customLabel =
		customRange?.from &&
		`${customRange.from.toLocaleDateString(undefined, { month: "short", day: "numeric" })} – ${(
			customRange.to || customRange.from
		).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;

	return (
		<div className="flex flex-wrap items-center gap-1">
			{RANGE_PRESETS.map((p) => (
				<Button
					key={p.key}
					size="sm"
					variant={preset === p.key ? "secondary" : "ghost"}
					className="h-7 px-2.5 text-xs"
					onClick={() => onPresetChange(p.key)}
				>
					{p.label}
				</Button>
			))}
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger
					render={
						<Button
							size="sm"
							variant={preset === "custom" ? "secondary" : "ghost"}
							className="h-7 gap-1 px-2.5 text-xs"
						>
							<IconCalendar className="size-3.5" />
							{customLabel || "Custom"}
						</Button>
					}
				/>
				<PopoverContent className="w-auto p-0">
					<Calendar
						mode="range"
						selected={customRange}
						onSelect={(next) => {
							onCustomRangeChange(next);
							if (next?.from) onPresetChange("custom");
							if (next?.from && next?.to) setOpen(false);
						}}
						numberOfMonths={1}
					/>
				</PopoverContent>
			</Popover>
		</div>
	);
}

function useRange(defaultPreset = "30d") {
	const [preset, setPreset] = React.useState(defaultPreset);
	const [customRange, setCustomRange] = React.useState(undefined);

	const range = React.useMemo(() => {
		if (preset === "custom" && customRange?.from) {
			return {
				start: startOfDay(customRange.from),
				end: endOfDay(customRange.to || customRange.from),
			};
		}
		const found = RANGE_PRESETS.find((p) => p.key === preset);
		return presetRange(found ? found.days : 30);
	}, [preset, customRange]);

	return { preset, setPreset, customRange, setCustomRange, range };
}

/** Evenly spaced day buckets across the range, capped so long spans stay readable. */
function dayBuckets(range, maxPoints = 60) {
	const spanDays = Math.max(
		1,
		Math.round((range.end.getTime() - range.start.getTime()) / 86400000) + 1
	);
	const step = Math.max(1, Math.ceil(spanDays / maxPoints));
	const points = [];
	for (let i = 0; i < spanDays; i += step) {
		const d = new Date(range.start);
		d.setDate(d.getDate() + i);
		points.push(endOfDay(d));
	}
	// Always land exactly on the range end so the last point is "today".
	const last = points[points.length - 1];
	if (!last || last.getTime() !== range.end.getTime()) points.push(new Date(range.end));
	return points;
}

/**
 * InventoryValueCard
 * Retail value of everything on hand, plotted cumulatively — each point is
 * the value of all stock that existed on or before that day, so the line
 * shows the catalog building up rather than a noisy per-day count.
 */
function InventoryValueCard() {
	const { items } = useInventory();
	const { batches: medBatches } = useMedicationBatches();
	const { preset, setPreset, customRange, setCustomRange, range } = useRange("30d");

	const { series, current, delta } = React.useMemo(() => {
		// One (createdAt, value) pair per stocked thing, so each day bucket is
		// a simple "sum everything that existed by then".
		const events = [];
		for (const i of items) {
			const ms = toMillis(i.createdAt);
			if (ms === null) continue;
			events.push({ ms, value: (Number(i.stock) || 0) * (Number(i.price) || 0) });
		}
		for (const b of medBatches) {
			const ms = toMillis(b.createdAt);
			if (ms === null) continue;
			events.push({ ms, value: (Number(b.quantity) || 0) * (Number(b.price) || 0) });
		}

		const points = dayBuckets(range);
		const series = points.map((date) => {
			const cutoff = date.getTime();
			let value = 0;
			for (const e of events) if (e.ms <= cutoff) value += e.value;
			return { date, value };
		});

		const current = series.length ? series[series.length - 1].value : 0;
		const first = series.length ? series[0].value : 0;
		return { series, current, delta: current - first };
	}, [items, medBatches, range]);

	const up = delta >= 0;

	return (
		<Card className="lg:col-span-2">
			<CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
				<div>
					<CardTitle>Inventory Value</CardTitle>
					<CardDescription>Retail value of all stock on hand</CardDescription>
				</div>
				<RangeFilter
					preset={preset}
					onPresetChange={setPreset}
					customRange={customRange}
					onCustomRangeChange={setCustomRange}
				/>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				<div className="flex items-baseline gap-3">
					<span className="text-4xl font-bold tabular-nums">{money(current)}</span>
					<span
						className={cn(
							"flex items-center gap-0.5 text-sm font-medium",
							up ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
						)}
					>
						{up ? (
							<IconTrendingUp className="size-4" />
						) : (
							<IconTrendingDown className="size-4" />
						)}
						{money(delta)}
					</span>
					<span className="text-xs text-muted-foreground">over this window</span>
				</div>

				<LineChart data={series} xDataKey="date" aspectRatio="21 / 9">
					<Grid />
					<Line dataKey="value" stroke="var(--chart-1)" strokeWidth={2.5} />
					<XAxis />
					<ChartTooltip />
				</LineChart>
			</CardContent>
		</Card>
	);
}

/**
 * MarginGauge
 * Average markup across everything priced — the health of pricing itself,
 * not of stock levels. Products with no selling price are skipped so unpriced
 * rows can't drag the average toward zero.
 */
function MarginGauge() {
	const { items } = useInventory();
	const { batches: medBatches } = useMedicationBatches();

	const { pct, priced } = React.useMemo(() => {
		const margins = [];
		const push = (price, cost) => {
			const p = Number(price) || 0;
			const c = Number(cost) || 0;
			if (p <= 0) return;
			margins.push(((p - c) / p) * 100);
		};
		for (const i of items) push(i.price, i.costPrice);
		for (const b of medBatches) push(b.price, b.costPrice);

		if (!margins.length) return { pct: 0, priced: 0 };
		const avg = margins.reduce((a, b) => a + b, 0) / margins.length;
		return { pct: Math.max(0, Math.min(100, Math.round(avg))), priced: margins.length };
	}, [items, medBatches]);

	return (
		<Card>
			<CardHeader>
				<CardTitle>Average Margin</CardTitle>
				<CardDescription>Markup across priced stock</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col items-center justify-center gap-2 py-2">
				<Gauge
					value={pct}
					centerValue={pct}
					defaultLabel="Margin"
					suffix="%"
					width={200}
					height={200}
					useGradient
					totalNotches={40}
					notchCornerRadius={2}
				/>
				<span className="text-xs text-muted-foreground">
					{priced} priced product{priced === 1 ? "" : "s"}
				</span>
			</CardContent>
		</Card>
	);
}

/**
 * ProfitCard
 * Margin split into what's already been earned and what's still locked in
 * unsold stock. Medication carries no `sold` field, so it only ever
 * contributes to the potential side.
 */
function ProfitCard() {
	const { items } = useInventory();
	const { batches: medBatches } = useMedicationBatches();

	const stats = React.useMemo(() => {
		let realized = 0;
		let potential = 0;
		for (const i of items) {
			const margin = (Number(i.price) || 0) - (Number(i.costPrice) || 0);
			realized += margin * (Number(i.sold) || 0);
			potential += margin * (Number(i.stock) || 0);
		}
		for (const b of medBatches) {
			const margin = (Number(b.price) || 0) - (Number(b.costPrice) || 0);
			potential += margin * (Number(b.quantity) || 0);
		}
		return { realized, potential, total: realized + potential };
	}, [items, medBatches]);

	return (
		<Card>
			<CardHeader>
				<CardTitle>Profit</CardTitle>
				<CardDescription>Earned plus what's still on the shelf</CardDescription>
			</CardHeader>
			<CardContent className="flex flex-col gap-4">
				<span className="text-3xl font-bold tabular-nums">{money(stats.total)}</span>
				<div className="flex flex-col gap-3 border-t pt-3">
					<div className="flex items-center justify-between gap-2">
						<span className="text-xs text-muted-foreground">Realized</span>
						<span className="text-sm font-semibold tabular-nums">{money(stats.realized)}</span>
					</div>
					<div className="flex items-center justify-between gap-2">
						<span className="text-xs text-muted-foreground">Potential</span>
						<span className="text-sm font-semibold tabular-nums">{money(stats.potential)}</span>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}

/** Units on hand per product category. */
function CategoryStockBarChart() {
	const { items } = useInventory();

	const data = React.useMemo(() => {
		const byCategory = new Map();
		for (const item of items) {
			const key = CATEGORY_LABELS[item.category] || item.category || "Other";
			byCategory.set(key, (byCategory.get(key) || 0) + (Number(item.stock) || 0));
		}
		return [...byCategory.entries()]
			.map(([name, units]) => ({ name, units }))
			.filter((d) => d.units > 0)
			.sort((a, b) => b.units - a.units);
	}, [items]);

	return (
		<Card className="lg:col-span-2">
			<CardHeader>
				<CardTitle>Stock by Category</CardTitle>
				<CardDescription>Units currently in stock</CardDescription>
			</CardHeader>
			<CardContent>
				{data.length ? (
					<BarChart data={data} xDataKey="name" aspectRatio="21 / 9">
						<Grid />
						<BarYAxis />
						<Bar dataKey="units" fill="var(--chart-1)" />
						<BarXAxis />
						<ChartTooltip />
					</BarChart>
				) : (
					<div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
						No stock recorded yet.
					</div>
				)}
			</CardContent>
		</Card>
	);
}

export function OverviewCharts() {
	return (
		<div className="flex flex-col gap-6">
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<InventoryValueCard />
				<MarginGauge />
			</div>
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				<CategoryStockBarChart />
				<ProfitCard />
			</div>
		</div>
	);
}
