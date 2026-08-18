"use client";

import * as React from "react";
import Link from "next/link";
import {
	Boxes,
	PackageCheck,
	AlertOctagon,
	TrendingUp,
	Layers,
	Plus,
	ShieldAlert,
	ArrowRight,
	Sparkles,
	Clock,
	RefreshCw,
} from "lucide-react";

import { useInventory, getStockStatus } from "@/lib/inventory-store";
import { useDefects } from "@/lib/defects-store";
import { usePurchaseOrders } from "@/lib/purchase-orders-store";
import { OverviewCharts } from "@/components/inventory/overview-charts";
import { AssetsPanel } from "@/components/inventory/assets-panel";
import { AddItemDialog } from "@/components/inventory/add-item-dialog";
import { AddBatchDialog } from "@/components/inventory/add-batch-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatMoney } from "@/lib/utils";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";

export function OverviewView() {
	const { items, batches, loading, refresh } = useInventory();
	const { defects } = useDefects();
	const { orders } = usePurchaseOrders();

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
		const totalUnits = items.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
		const totalVal = items.reduce(
			(sum, i) => sum + (Number(i.stock) || 0) * (Number(i.price) || 0),
			0
		);
		const totalSoldUnits = items.reduce((sum, i) => sum + (Number(i.sold) || 0), 0);
		const totalRevenue = items.reduce(
			(sum, i) => sum + (Number(i.sold) || 0) * (Number(i.price) || 0),
			0
		);
		const pendingBatches = batches.filter((b) => b.status !== "Received").length;
		const openDefects = defects.filter((d) => d.status !== "Resolved").length;
		const pendingPOs = orders.filter((o) => o.status === "Ordered" || o.status === "Draft").length;

		const stockAlerts = items
			.filter((i) => getStockStatus(i) !== "In stock")
			.sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0))
			.slice(0, 5);

		const recentDefects = [...defects]
			.sort((a, b) => toMillis(b.reportedAt) - toMillis(a.reportedAt))
			.slice(0, 5);

		return {
			totalUnits,
			totalVal,
			totalSoldUnits,
			totalRevenue,
			pendingBatches,
			openDefects,
			pendingPOs,
			stockAlerts,
			recentDefects,
		};
	}, [items, batches, defects, orders]);

	return (
		<div className="flex w-full flex-col gap-6">
			{/* Top Header Action Bar */}
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-border/70 bg-gradient-to-r from-background via-muted/30 to-background p-5 shadow-xs">
				<div className="flex flex-col gap-1">
					<div className="flex items-center gap-2">
						<span className="flex size-2 rounded-full bg-emerald-500 animate-pulse" />
						<span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
							Live Inventory Feed
						</span>
					</div>
					<h2 className="text-2xl font-bold tracking-tight title-gradient">Shop & Stock Intelligence</h2>
					<p className="text-sm text-muted-foreground">
						Real-time metrics, active batches, stock alerts, and valuation.
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-2.5">
					<Button
						variant="outline"
						size="sm"
						onClick={refresh}
						className="h-9 gap-1.5 rounded-xl border-border/80 bg-background/80 hover:bg-muted"
					>
						<RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
						<span>Sync</span>
					</Button>
					<AddBatchDialog
						trigger={
							<Button variant="outline" size="sm" className="h-9 gap-1.5 rounded-xl border-border/80 bg-background/80 hover:bg-muted">
								<Plus className="size-3.5" />
								<span>New Batch</span>
							</Button>
						}
					/>
					<AddItemDialog
						trigger={
							<Button size="sm" className="h-9 gap-1.5 rounded-xl shadow-xs">
								<Plus className="size-3.5" />
								<span>New Product</span>
							</Button>
						}
					/>
				</div>
			</div>

			{/* Modern KPI Cards Grid */}
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
				{/* Total Inventory Value */}
				<Card className="relative overflow-hidden rounded-2xl border-border/60 bg-gradient-to-br from-emerald-500/10 via-background to-background p-5 transition-all hover:border-emerald-500/30 hover:shadow-md">
					<div className="flex items-center justify-between">
						<span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
							Total Valuation
						</span>
						<span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
							<TrendingUp className="size-4" />
						</span>
					</div>
					<div className="mt-3 flex flex-col">
						<span className="text-3xl font-extrabold tracking-tight tabular-nums">
							{formatMoney(stats.totalVal)}
						</span>
						<span className="mt-1 text-xs text-muted-foreground">
							{stats.totalUnits.toLocaleString()} units currently on hand
						</span>
					</div>
				</Card>

				{/* Active products in Catalog */}
				<Card className="relative overflow-hidden rounded-2xl border-border/60 bg-gradient-to-br from-blue-500/10 via-background to-background p-5 transition-all hover:border-blue-500/30 hover:shadow-md">
					<div className="flex items-center justify-between">
						<span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
							Catalog products
						</span>
						<span className="flex size-8 items-center justify-center rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400">
							<Boxes className="size-4" />
						</span>
					</div>
					<div className="mt-3 flex flex-col">
						<span className="text-3xl font-extrabold tracking-tight tabular-nums">
							{items.length}
						</span>
						<span className="mt-1 text-xs text-muted-foreground">
							Frames, Sunglasses, Spectacles & Lenses
						</span>
					</div>
				</Card>

				{/* Inbound & Batches Pending */}
				<Card className="relative overflow-hidden rounded-2xl border-border/60 bg-gradient-to-br from-amber-500/10 via-background to-background p-5 transition-all hover:border-amber-500/30 hover:shadow-md">
					<div className="flex items-center justify-between">
						<span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
							Inbound Batches
						</span>
						<span className="flex size-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
							<PackageCheck className="size-4" />
						</span>
					</div>
					<div className="mt-3 flex flex-col">
						<span className="text-3xl font-extrabold tracking-tight tabular-nums">
							{stats.pendingBatches}
						</span>
						<span className="mt-1 text-xs text-muted-foreground">
							{batches.length} total batches in system
						</span>
					</div>
				</Card>

				{/* Defects & Alerts */}
				<Card className="relative overflow-hidden rounded-2xl border-border/60 bg-gradient-to-br from-red-500/10 via-background to-background p-5 transition-all hover:border-red-500/30 hover:shadow-md">
					<div className="flex items-center justify-between">
						<span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
							Defects & Alerts
						</span>
						<span className="flex size-8 items-center justify-center rounded-xl bg-red-500/15 text-red-600 dark:text-red-400">
							<AlertOctagon className="size-4" />
						</span>
					</div>
					<div className="mt-3 flex flex-col">
						<span className="text-3xl font-extrabold tracking-tight tabular-nums">
							{stats.openDefects}
						</span>
						<span className="mt-1 text-xs text-muted-foreground">
							{stats.stockAlerts.length} stock restock warnings
						</span>
					</div>
				</Card>
			</div>

			{/* Visual Charts Component */}
			<OverviewCharts />

			{/* Asset Distribution */}
			<AssetsPanel />

			{/* Bottom Actionable Tables */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
				{/* Stock Alerts Card */}
				<div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
					<div className="flex items-center justify-between border-b bg-muted/40 px-5 py-3.5">
						<div className="flex items-center gap-2">
							<ShieldAlert className="size-4 text-amber-500" />
							<span className="text-sm font-semibold">Stock Reorder Alerts</span>
						</div>
						<Link
							href="/shop/glasses"
							className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
						>
							View catalog
							<ArrowRight className="size-3" />
						</Link>
					</div>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Product Model</TableHead>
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
										<TableRow key={item.id} className="hover:bg-muted/30">
											<TableCell className="font-medium text-sm">{item.model}</TableCell>
											<TableCell className="text-xs text-muted-foreground">{batchLabel(item.batchId)}</TableCell>
											<TableCell className="text-right font-semibold tabular-nums text-sm">
												{item.stock ?? 0}
											</TableCell>
											<TableCell>
												<Badge
													variant="outline"
													className={cn(
														"px-2 py-0.5 text-xs font-medium rounded-full",
														status === "Out of stock"
															? "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400"
															: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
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
									<TableCell colSpan={4} className="h-28 text-center text-sm text-muted-foreground">
										All inventory is well-stocked above reorder thresholds.
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>

				{/* Recent Defects Log */}
				<div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
					<div className="flex items-center justify-between border-b bg-muted/40 px-5 py-3.5">
						<div className="flex items-center gap-2">
							<AlertOctagon className="size-4 text-red-500" />
							<span className="text-sm font-semibold">Recent Defect Reports</span>
						</div>
						<Link
							href="/shop/defects"
							className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
						>
							Manage defects
							<ArrowRight className="size-3" />
						</Link>
					</div>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Defective Item</TableHead>
								<TableHead className="text-right">Qty</TableHead>
								<TableHead>Reported Reason</TableHead>
								<TableHead>Status</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{stats.recentDefects.length ? (
								stats.recentDefects.map((d) => (
									<TableRow key={d.id} className="hover:bg-muted/30">
										<TableCell className="font-medium text-sm">{d.itemModel}</TableCell>
										<TableCell className="text-right font-semibold tabular-nums text-sm">
											{d.quantity}
										</TableCell>
										<TableCell className="text-xs text-muted-foreground max-w-[180px] truncate">
											{d.reason}
										</TableCell>
										<TableCell>
											<Badge
												variant="outline"
												className={cn(
													"px-2 py-0.5 text-xs font-medium rounded-full",
													d.status === "Resolved"
														? "border-green-500/30 bg-green-500/10 text-green-600"
														: "border-red-500/30 bg-red-500/10 text-red-600"
												)}
											>
												{d.status || "Open"}
											</Badge>
										</TableCell>
									</TableRow>
								))
							) : (
								<TableRow>
									<TableCell colSpan={4} className="h-28 text-center text-sm text-muted-foreground">
										No damaged or defective items logged.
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
