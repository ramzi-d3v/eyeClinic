"use client";

import * as React from "react";

import { useInventory } from "@/lib/inventory-store";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { formatMoney } from "@/lib/utils";

/**
 * TopSellersTable
 * Shop items ranked by units sold. Shared between the Reports dashboard
 * (top 5, via `limit`) and its own dedicated /shop/reports/top-sellers
 * page (full list).
 */
export function TopSellersTable({ limit } = {}) {
	const { items } = useInventory();

	const topSellers = React.useMemo(() => {
		const sorted = [...items]
			.filter((i) => (Number(i.sold) || 0) > 0)
			.sort((a, b) => (Number(b.sold) || 0) - (Number(a.sold) || 0));
		return limit ? sorted.slice(0, limit) : sorted;
	}, [items, limit]);

	return (
		<div className="overflow-hidden rounded-lg border">
			<div className="border-b bg-muted px-4 py-2 text-sm font-medium">Top sellers</div>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Model</TableHead>
						<TableHead className="text-right">Units sold</TableHead>
						<TableHead className="text-right">Revenue</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{topSellers.length ? (
						topSellers.map((i) => (
							<TableRow key={i.id}>
								<TableCell className="font-medium">{i.model}</TableCell>
								<TableCell className="text-right tabular-nums">{i.sold}</TableCell>
								<TableCell className="text-right tabular-nums">
									{formatMoney((Number(i.sold) || 0) * (Number(i.price) || 0))}
								</TableCell>
							</TableRow>
						))
					) : (
						<TableRow>
							<TableCell colSpan={3} className="h-20 text-center text-muted-foreground">
								No sales recorded yet.
							</TableCell>
						</TableRow>
					)}
				</TableBody>
			</Table>
		</div>
	);
}
