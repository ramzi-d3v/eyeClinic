"use client";

import * as React from "react";
import {
	ShoppingCart,
	Package,
	AlertCircle,
	Plus,
	TrendingUp,
	Boxes,
} from "lucide-react";
import { toast } from "sonner";

import { useInventory, getStockStatus } from "@/lib/inventory-store";
import ShopHeader from "@/components/appshell/shop-header";
import { GlassesTable } from "@/components/inventory/glasses-table";
import { AddItemDialog } from "@/components/inventory/add-item-dialog";
import { AddBatchDialog } from "@/components/inventory/add-batch-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn, formatMoney } from "@/lib/utils";

export function ShopDashboard() {
	const { items, batches } = useInventory();

	const batchLabel = (batchId) => {
		if (!batchId) return "—";
		const b = batches.find((x) => x.id === batchId);
		return b ? b.batchNumber : "—";
	};

	const lowStockItems = React.useMemo(() => {
		return items
			.filter((i) => getStockStatus(i) !== "In stock")
			.sort((a, b) => (Number(a.stock) || 0) - (Number(b.stock) || 0));
	}, [items]);

	// `item.category` is the fixed Sunglasses/Frame/Spectacles type — every
	// item has one, so breaking it down would just re-show the three shop
	// sections. `productCategory` is the batch's real, admin-managed
	// category (Input Manager), which is what a "breakdown" actually means.
	// Items added before that field existed fall into "Uncategorized" rather
	// than being silently dropped from the count.
	const categoryDistribution = React.useMemo(() => {
		const counts = {};
		items.forEach((i) => {
			const key = i.productCategory || "Uncategorized";
			counts[key] = (counts[key] || 0) + 1;
		});
		return Object.entries(counts)
			.sort(([, a], [, b]) => b - a)
			.map(([name, count]) => ({
				name,
				count,
				percentage: items.length ? Math.round((count / items.length) * 100) : 0,
			}));
	}, [items]);

	return (
		<div className="flex w-full flex-col gap-6">
			{/* Top Shop Hub Banner — bleeds to the page edges, no card border */}
			<div className="relative -mx-4 -mt-4 overflow-hidden md:-mx-6 md:-mt-6">
				<div className="absolute inset-0 bg-gradient-to-br from-emerald-500/6 via-transparent to-transparent" />
				<div className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-emerald-500/8 blur-3xl" />
				<div className="relative flex flex-col gap-4 px-4 pt-6 pb-8 sm:flex-row sm:items-center sm:justify-between md:px-6">
					<div className="flex flex-col gap-1">
						{/* <div className="flex items-center gap-2">
							<span className="flex size-2 rounded-full bg-emerald-500 animate-pulse" />
							<span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
								Retail Commerce Hub
							</span>
						</div> */}
						<h2 className="text-4xl font-bold tracking-tight sm:text-3xl title-gradient">Shop Inventory & Sales</h2>
						<p className="max-w-xl text-sm text-muted-foreground">
							Product catalog management, stock tracking, batch intake, and inventory valuation.
						</p>
					</div>
					<div className="flex flex-wrap items-center gap-2.5">
						<AddBatchDialog
							trigger={
								<Button variant="outline" size="sm" className="h-9 gap-1.5 rounded-xl border-border/80 bg-background/80 hover:bg-muted">
									<Package className="size-3.5" />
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
			</div>

			{/* KPI Deck */}
			<ShopHeader />

			{/* Middle Row: Low Stock Queue & Category Breakdown */}
			<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
				{/* Low Stock Queue */}
				<Card className="lg:col-span-2 rounded-2xl border-border/70 shadow-xs">
					<CardHeader className="flex flex-row items-center justify-between pb-3">
						<div className="flex items-center gap-2">
							<AlertCircle className="size-4 text-amber-500" />
							<CardTitle className="text-base font-semibold">Stock Reorder Alerts</CardTitle>
						</div>
						<Badge variant="outline" className="text-xs font-medium px-2.5 py-0.5">
							{lowStockItems.length} on watch
						</Badge>
					</CardHeader>
					<CardContent className="flex flex-col gap-3">
						{lowStockItems.length ? (
							<div className="flex flex-col divide-y divide-border/60">
								{lowStockItems.map((item) => {
									const status = getStockStatus(item);
									const isOutOfStock = status === "Out of stock";
									const isLowStock = status === "Low stock";

									return (
										<div
											key={item.id}
											className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between hover:bg-muted/30 px-2 rounded-lg transition-colors"
										>
											<div className="flex items-start gap-3">
												<div className="flex size-10 shrink-0 flex-col items-center justify-center rounded-xl bg-muted/60 font-mono text-xs font-semibold">
													<span>{item.stock || 0}</span>
												</div>
												<div className="flex flex-col">
													<div className="flex items-center gap-2">
														<span className="font-semibold text-sm">{item.model}</span>
														<Badge
															variant="outline"
															className={cn(
																"px-1.5 py-0 text-[11px] font-normal",
																isOutOfStock && "border-red-500/30 text-red-600 dark:text-red-400 bg-red-500/10",
																isLowStock && "border-amber-500/30 text-amber-600 dark:text-amber-400 bg-amber-500/10"
															)}
														>
															{status}
														</Badge>
													</div>
													<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mt-0.5">
														<span>{item.productCategory || "Uncategorized"}</span>
														<span>·</span>
														<span>Batch {batchLabel(item.batchId)}</span>
														<span>·</span>
														<span>{formatMoney(item.price)} / unit</span>
													</div>
												</div>
											</div>

											{/* Reorder Action */}
											<div className="flex items-center gap-1.5 self-end sm:self-center">
												<Button
													size="sm"
													variant="outline"
													className="h-8 gap-1 px-2.5 text-xs text-amber-600 border-amber-500/30 hover:bg-amber-500/10"
													onClick={() => toast.info(`Open a purchase order for ${item.model}`)}
												>
													<TrendingUp className="size-3.5" />
													<span>Reorder</span>
												</Button>
											</div>
										</div>
									);
								})}
							</div>
						) : (
							<div className="flex h-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border/70 p-4 text-center">
								<ShoppingCart className="size-6 text-muted-foreground" />
								<p className="text-sm font-medium">All inventory is well stocked</p>
								<p className="text-xs text-muted-foreground">
									No reorder alerts at this time.
								</p>
							</div>
						)}
					</CardContent>
				</Card>

				{/* Category Breakdown Summary */}
				<Card className="rounded-2xl border-border/70 shadow-xs flex flex-col justify-between">
					<CardHeader className="pb-3">
						<div className="flex items-center gap-2">
							<Boxes className="size-4 text-blue-500" />
							<CardTitle className="text-base font-semibold">Category Breakdown</CardTitle>
						</div>
					</CardHeader>
					<CardContent className="flex flex-col gap-3">
						{categoryDistribution.length ? (
							categoryDistribution.map((item) => (
								<div key={item.name} className="flex flex-col gap-1">
									<div className="flex items-center justify-between text-xs">
										<span className="font-medium">{item.name}</span>
										<span className="text-muted-foreground tabular-nums">
											{item.count} ({item.percentage}%)
										</span>
									</div>
									<div className="h-2 w-full overflow-hidden rounded-full bg-muted">
										<div
											className="h-full rounded-full bg-primary transition-all"
											style={{ width: `${Math.max(item.percentage, 4)}%` }}
										/>
									</div>
								</div>
							))
						) : (
							<div className="flex h-32 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border/70 p-4 text-center">
								<Boxes className="size-6 text-muted-foreground" />
								<p className="text-sm font-medium">No categories yet</p>
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{/* Master Product Catalog Table */}
			<div className="rounded-2xl border border-border/70 bg-card p-4 shadow-xs">
				<div className="mb-4 flex items-center justify-between">
					<div>
						<h3 className="text-lg font-bold">Complete Product Catalog</h3>
						<p className="text-xs text-muted-foreground">
							Filter by status, category, batch, or price range.
						</p>
					</div>
				</div>
				<GlassesTable />
			</div>
		</div>
	);
}
