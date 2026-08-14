"use client";

import * as React from "react";
import Link from "next/link";
import { Boxes, PackageCheck, AlertOctagon } from "lucide-react";

import { useInventory, getStockStatus } from "@/lib/inventory-store";
import { useDefects } from "@/lib/defects-store";
import StatCard from "@/components/global/statCard";
import { OverviewCharts } from "@/components/inventory/overview-charts";
import { AssetsPanel } from "@/components/inventory/assets-panel";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

export function OverviewView() {
	const { items, batches } = useInventory();
	const { defects } = useDefects();

	// `createdAt`/`reportedAt` are Firestore Timestamps here, not strings —
	// `.toMillis()` when present, otherwise fall back to a plain Date parse.
	const toMillis = (value) => {
		if (!value) return 0;
		if (typeof value.toMillis === "function") return value.toMillis();
		const d = new Date(value);
		return Number.isNaN(d.getTime()) ? 0 : d.getTime();
	};

	const batchLabel = (batchId) => {
		if (!batchId) return "—";
		const b = batches.find((x) => x.id === batchId);
		return b ? b.batchNumber : "—";
	};

	const stats = React.useMemo(() => {
		const pendingBatches = batches.filter((b) => b.status !== "Received").length;
		const openDefects = defects.length;
		// Out of stock first, then lowest stock — the units needing attention
		// soonest float to the top regardless of when they were added.
		const stockAlerts = items
			.filter((i) => getStockStatus(i) !== "In stock")
			.sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0))
			.slice(0, 5);
		const recentDefects = [...defects]
			.sort((a, b) => toMillis(b.reportedAt) - toMillis(a.reportedAt))
			.slice(0, 5);
		return { pendingBatches, openDefects, stockAlerts, recentDefects };
	}, [items, batches, defects]);

	return (
		<div className="flex w-full flex-col gap-6">
			{/* Stock value lives in the Inventory Value hero below — these three
			    carry the counts the charts don't. */}
			<div className="w-full grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
				<StatCard
					icon={Boxes}
					iconColor="#2F6FE0"
					iconBg="#DCE9FB"
					cardBg="#EEF4FD"
					label="SKUs in catalog"
					sublabel="Frames, lenses, contacts"
					value={String(items.length)}
					trendColor="#2F6FE0"
					trendData={[3, 4, 4, 5, 5, 6, 6, items.length || 1]}
					footerStats={[]}
				/>
				<StatCard
					icon={PackageCheck}
					iconColor="#D9822B"
					iconBg="#FBDFC9"
					cardBg="#FDF1E7"
					label="Batches pending"
					sublabel="Not yet received"
					value={String(stats.pendingBatches)}
					trendColor="#D9822B"
					trendData={[1, 2, 1, 2, 2, 1, 2, stats.pendingBatches || 1]}
					footerStats={[]}
				/>
				<StatCard
					icon={AlertOctagon}
					iconColor="#C0392B"
					iconBg="#F8D7D5"
					cardBg="#FDF0EF"
					label="Defects logged"
					sublabel="All time"
					value={String(stats.openDefects)}
					trendColor="#C0392B"
					trendData={[0, 1, 1, 2, 1, 2, 1, stats.openDefects || 0]}
					footerStats={[]}
				/>
			</div>

			<OverviewCharts />

			<AssetsPanel />

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<div className="overflow-hidden rounded-lg border">
					<div className="flex items-center justify-between border-b bg-muted px-4 py-2">
						<span className="text-sm font-medium">Stock alerts</span>
						<Link href="/shop" className="text-xs text-primary hover:underline">
							View all
						</Link>
					</div>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Model</TableHead>
								<TableHead>Batch</TableHead>
								<TableHead className="text-right">Stock</TableHead>
								<TableHead>Status</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{stats.stockAlerts.length ? (
								stats.stockAlerts.map((item) => {
									const status = getStockStatus(item);
									return (
										<TableRow key={item.id}>
											<TableCell className="font-medium">{item.model}</TableCell>
											<TableCell className="text-muted-foreground">{batchLabel(item.batchId)}</TableCell>
											<TableCell className="text-right tabular-nums">{item.stock ?? 0}</TableCell>
											<TableCell>
												<Badge
													variant="outline"
													className={cn(
														"px-1.5",
														status === "Out of stock"
															? "border-red-500/30 text-red-600 dark:text-red-400"
															: "border-amber-500/30 text-amber-600 dark:text-amber-400"
													)}
												>
													{status}
												</Badge>
											</TableCell>
										</TableRow>
									);
								})
							) : (
								<TableRow>
									<TableCell colSpan={4} className="h-20 text-center text-muted-foreground">
										Everything is well stocked.
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>

				<div className="overflow-hidden rounded-lg border">
					<div className="flex items-center justify-between border-b bg-muted px-4 py-2">
						<span className="text-sm font-medium">Recent defects</span>
						<Link href="/shop/defects" className="text-xs text-primary hover:underline">
							View all
						</Link>
					</div>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Item</TableHead>
								<TableHead className="text-right">Qty</TableHead>
								<TableHead>Reason</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{stats.recentDefects.length ? (
								stats.recentDefects.map((d) => (
									<TableRow key={d.id}>
										<TableCell className="font-medium">{d.itemModel}</TableCell>
										<TableCell className="text-right tabular-nums">{d.quantity}</TableCell>
										<TableCell className="text-muted-foreground">{d.reason}</TableCell>
									</TableRow>
								))
							) : (
								<TableRow>
									<TableCell colSpan={3} className="h-20 text-center text-muted-foreground">
										No defects logged.
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
			</div>
		</div>
	);
}
