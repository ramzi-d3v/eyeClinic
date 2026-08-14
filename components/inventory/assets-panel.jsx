"use client";

import * as React from "react";
import Link from "next/link";
import {
	IconArrowUpRight,
	IconArrowDownRight,
	IconEye,
	IconGlass,
	IconPill,
	IconSunglasses,
} from "@tabler/icons-react";

import { useInventory } from "@/lib/inventory-store";
import { useMedicationBatches } from "@/lib/medication-batches-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn, formatMoney } from "@/lib/utils";

const money = (n) => formatMoney(Math.abs(n));

/**
 * One asset group's margin position — realized (already sold) on top,
 * with the unrealized value still sitting in stock underneath. `up` is
 * driven by the sign of the realized figure, so a group selling below cost
 * genuinely reads as a loss rather than always trending green.
 */
function AssetTile({ icon, label, realized, potential, units, href, realizedTracked = true }) {
	const up = realized >= 0;

	const body = (
		<div className="flex flex-col gap-2 rounded-xl border bg-muted/30 p-4 transition-colors hover:bg-muted/50">
			<div className="flex items-center justify-between gap-2">
				<div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
					<span className="flex size-6 items-center justify-center rounded-md bg-background [&_svg]:size-3.5">
						{icon}
					</span>
					{label}
				</div>
				{realizedTracked ? (
					<span
						className={cn(
							"flex items-center gap-0.5 text-xs font-medium",
							up ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
						)}
					>
						{up ? (
							<IconArrowUpRight className="size-3.5" />
						) : (
							<IconArrowDownRight className="size-3.5" />
						)}
						{money(realized)}
					</span>
				) : (
					// Medication batches carry no `sold` field, so there's no
					// realized figure to show — saying so beats rendering a
					// green $0 that reads as "broke even".
					<span className="text-[11px] text-muted-foreground">Sales not tracked</span>
				)}
			</div>
			<span className="text-2xl font-bold tabular-nums">{money(potential)}</span>
			<span className="text-[11px] text-muted-foreground">
				{units.toLocaleString()} units in stock
			</span>
		</div>
	);

	return href ? (
		<Link href={href} className="block">
			{body}
		</Link>
	) : (
		body
	);
}

export function AssetsPanel() {
	const { items } = useInventory();
	const { batches: medBatches } = useMedicationBatches();

	// Realized = margin on units already sold. Potential = margin still
	// sitting in stock. Medication batches carry no `sold` field at all, so
	// that group reports potential only and flags its realized side as
	// untracked rather than implying a $0 break-even.
	const groups = React.useMemo(() => {
		const itemGroup = (predicate) => {
			let realized = 0;
			let potential = 0;
			let units = 0;
			for (const i of items.filter(predicate)) {
				const margin = (Number(i.price) || 0) - (Number(i.costPrice) || 0);
				realized += margin * (Number(i.sold) || 0);
				potential += margin * (Number(i.stock) || 0);
				units += Number(i.stock) || 0;
			}
			return { realized, potential, units };
		};

		let medPotential = 0;
		let medUnits = 0;
		for (const b of medBatches) {
			const margin = (Number(b.price) || 0) - (Number(b.costPrice) || 0);
			const qty = Number(b.quantity) || 0;
			medPotential += margin * qty;
			medUnits += qty;
		}

		return [
			{
				key: "glasses",
				label: "Glasses",
				icon: <IconSunglasses />,
				href: "/shop/glasses",
				...itemGroup((i) => i.category === "Sunglasses"),
			},
			{
				key: "frames",
				label: "Frames",
				icon: <IconGlass />,
				href: "/shop/frame",
				...itemGroup((i) => i.category === "Frame"),
			},
			{
				key: "spectacles",
				label: "Spectacles",
				icon: <IconEye />,
				href: "/shop/spectacles",
				...itemGroup((i) => i.category === "Spectacles"),
			},
			{
				key: "medication",
				label: "Medication",
				icon: <IconPill />,
				href: "/shop/batches/medication",
				realized: 0,
				realizedTracked: false,
				potential: medPotential,
				units: medUnits,
			},
		];
	}, [items, medBatches]);

	return (
		<Card>
			<CardHeader className="flex-row items-center justify-between gap-2 space-y-0">
				<CardTitle>My Assets</CardTitle>
				<Button
					variant="outline"
					size="sm"
					className="h-7 px-2.5 text-xs"
					nativeButton={false}
					render={<Link href="/shop">View all</Link>}
				/>
			</CardHeader>
			<CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
				{groups.map((g) => (
					<AssetTile
						key={g.key}
						icon={g.icon}
						label={g.label}
						realized={g.realized}
						realizedTracked={g.realizedTracked}
						potential={g.potential}
						units={g.units}
						href={g.href}
					/>
				))}
			</CardContent>
		</Card>
	);
}
