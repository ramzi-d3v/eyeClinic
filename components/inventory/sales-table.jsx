"use client";

// Every sale that's been recorded, split into Items and Medication. Rows
// come from the `sales` collection — one document per "Mark sold" — so this
// is a history of what actually left, not a snapshot of counters.

import * as React from "react";
import {
	IconBarcode,
	IconBox,
	IconCalendar,
	IconChevronLeft,
	IconChevronRight,
	IconChevronsLeft,
	IconChevronsRight,
	IconDotsVertical,
	IconDownload,
	IconSearch,
	IconTrash,
	IconX,
} from "@tabler/icons-react";
import {
	columnFilteringFeature,
	columnVisibilityFeature,
	createColumnHelper,
	createFilteredRowModel,
	createPaginatedRowModel,
	createSortedRowModel,
	FlexRender,
	rowPaginationFeature,
	rowSelectionFeature,
	rowSortingFeature,
	tableFeatures,
	useTable,
} from "@tanstack/react-table";
import { toast } from "sonner";

import { useSales, saleTotal, isMedicationSale } from "@/lib/sales-store";
import StatCard, { StatCardDeck } from "@/components/global/statCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatMoney } from "@/lib/utils";

const features = tableFeatures({
	columnFilteringFeature,
	columnVisibilityFeature,
	rowPaginationFeature,
	rowSelectionFeature,
	rowSortingFeature,
	filteredRowModel: createFilteredRowModel(),
	paginatedRowModel: createPaginatedRowModel(),
	sortedRowModel: createSortedRowModel(),
});

const columnHelper = createColumnHelper();

const TABS = [
	{ value: "items", label: "Items", match: (s) => !isMedicationSale(s) },
	{ value: "medication", label: "Medication", match: isMedicationSale },
];

// Quick presets plus a real calendar for an exact range — same pattern as
// the Overview page's chart filter, so "pick a date range" looks and works
// the same wherever it shows up in Shop.
const RANGE_PRESETS = [
	{ key: "today", label: "Today", days: 1 },
	{ key: "7d", label: "7D", days: 7 },
	{ key: "30d", label: "30D", days: 30 },
	{ key: "90d", label: "90D", days: 90 },
	{ key: "all", label: "All", days: null },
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

/** Inclusive day-bounded window for a preset's day count, or null for "all time". */
function presetRange(days) {
	if (!days) return null;
	const end = endOfDay(new Date());
	const start = startOfDay(new Date());
	start.setDate(start.getDate() - (days - 1));
	return { start, end };
}

const formatDate = (value) => {
	if (!value) return "—";
	if (typeof value === "string") return value.slice(0, 10);
	const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
	return Number.isNaN(date.getTime()) ? "—" : date.toISOString().slice(0, 10);
};

/**
 * DateRangeFilter
 * Preset buttons (Today / 7D / 30D / 90D / All) plus a shadcn Calendar in a
 * popover for an exact custom range — picking a day in the calendar swaps
 * the active preset to "custom" automatically.
 */
function DateRangeFilter({ preset, onPresetChange, customRange, onCustomRangeChange }) {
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
					className="h-9 px-2.5 text-xs"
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
							className="h-9 gap-1.5 px-2.5 text-xs"
						>
							<IconCalendar className="size-3.5" />
							{customLabel || "Custom"}
						</Button>
					}
				/>
				<PopoverContent className="w-auto p-0" align="start">
					<Calendar
						mode="range"
						selected={customRange}
						onSelect={(next) => {
							onCustomRangeChange(next);
							if (next?.from) onPresetChange("custom");
							if (next?.from && next?.to) setOpen(false);
						}}
						numberOfMonths={2}
					/>
				</PopoverContent>
			</Popover>
		</div>
	);
}

function buildColumns({ onDelete }) {
	return columnHelper.columns([
		columnHelper.accessor("soldAt", {
			header: "Date",
			cell: ({ row }) => (
				<span className="text-sm tabular-nums">{formatDate(row.original.soldAt)}</span>
			),
		}),
		columnHelper.accessor("itemName", {
			header: "Item",
			cell: ({ row }) => (
				<div className="flex flex-col">
					<span className="font-medium">{row.original.itemName || "Unnamed"}</span>
					{row.original.brand && (
						<span className="truncate text-xs text-muted-foreground">{row.original.brand}</span>
					)}
				</div>
			),
			enableHiding: false,
		}),
		columnHelper.display({
			id: "type",
			header: "Type",
			// The fixed Sunglasses/Frame/Spectacles/Medication value — which
			// shop section this came out of, not the product's own category.
			cell: ({ row }) => (
				<Badge variant="outline" className="px-1.5 text-muted-foreground">
					{row.original.category || "—"}
				</Badge>
			),
		}),
		columnHelper.display({
			id: "category",
			header: "Category",
			// The batch's real, admin-managed category — kept as its own
			// column so it never gets read as the same thing as Type above.
			cell: ({ row }) =>
				row.original.productCategory ? (
					<Badge variant="secondary" className="px-1.5">
						{row.original.productCategory}
					</Badge>
				) : (
					<span className="text-muted-foreground">—</span>
				),
		}),
		columnHelper.display({
			id: "batch",
			header: "Batch",
			cell: ({ row }) =>
				row.original.batchNumber ? (
					<span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
						<IconBarcode className="size-3.5 shrink-0" />
						{row.original.batchNumber}
					</span>
				) : (
					<span className="text-muted-foreground">—</span>
				),
		}),
		columnHelper.accessor("quantity", {
			header: "Qty",
			cell: ({ row }) => (
				<div className="flex items-center gap-1 text-sm whitespace-nowrap">
					<IconBox className="size-3.5 shrink-0 text-muted-foreground" />
					<span>{row.original.quantity ?? 0}</span>
					<span className="text-[11px] text-muted-foreground">{row.original.unit}</span>
				</div>
			),
		}),
		columnHelper.accessor("unitPrice", {
			header: () => <div className="w-full text-right">Unit price</div>,
			cell: ({ row }) => (
				<div className="text-right tabular-nums">
					{formatMoney(Number(row.original.unitPrice) || 0)}
				</div>
			),
		}),
		columnHelper.display({
			id: "total",
			header: () => <div className="w-full text-right">Total</div>,
			cell: ({ row }) => (
				<div className="text-right font-medium tabular-nums text-emerald-600 dark:text-emerald-400">
					{formatMoney(saleTotal(row.original))}
				</div>
			),
		}),
		columnHelper.display({
			id: "actions",
			header: () => <div className="text-right">Actions</div>,
			cell: ({ row }) => (
				<div className="flex items-center justify-end">
					<DropdownMenu>
						<DropdownMenuTrigger
							render={
								<Button variant="ghost" className="size-7 p-0">
									<span className="sr-only">Open menu</span>
									<IconDotsVertical className="size-3.5" />
								</Button>
							}
						/>
						<DropdownMenuContent align="end" className="w-48">
							<DropdownMenuItem variant="destructive" onClick={() => onDelete(row.original.id)}>
								<IconTrash className="size-3.5" />
								Delete record
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			),
		}),
	]);
}

export function SalesTable() {
	const { sales, loading, removeSale } = useSales();
	const [tab, setTab] = React.useState("items");
	const [rangePreset, setRangePreset] = React.useState("30d");
	const [customRange, setCustomRange] = React.useState(undefined);
	const [search, setSearch] = React.useState("");
	const [rowSelection, setRowSelection] = React.useState({});
	const [columnVisibility, setColumnVisibility] = React.useState({});
	const [columnFilters, setColumnFilters] = React.useState([]);
	const [sorting, setSorting] = React.useState([]);
	const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });

	// Any filter change can shrink the result set below the current page.
	const setFilter = React.useCallback((apply) => {
		apply();
		setPagination((p) => ({ ...p, pageIndex: 0 }));
	}, []);

	const handleDelete = React.useCallback(
		async (id) => {
			const { didSucceed } = await removeSale(id);
			if (didSucceed) {
				toast.info("Sale record deleted — stock was not restored");
			} else {
				toast.error("Couldn't delete that record — try again.");
			}
		},
		[removeSale]
	);

	const columns = React.useMemo(() => buildColumns({ onDelete: handleDelete }), [handleDelete]);

	// The tab narrows first, so the counts, stat cards and totals below
	// describe only the sales on the tab you're actually looking at.
	const tabSales = React.useMemo(() => {
		const active = TABS.find((t) => t.value === tab) ?? TABS[0];
		return sales.filter(active.match);
	}, [sales, tab]);

	const tabCounts = React.useMemo(
		() => Object.fromEntries(TABS.map((t) => [t.value, sales.filter(t.match).length])),
		[sales]
	);

	const dateBounds = React.useMemo(() => {
		if (rangePreset === "custom" && customRange?.from) {
			return { start: startOfDay(customRange.from), end: endOfDay(customRange.to || customRange.from) };
		}
		const opt = RANGE_PRESETS.find((p) => p.key === rangePreset);
		return presetRange(opt?.days);
	}, [rangePreset, customRange]);

	const filtered = React.useMemo(() => {
		const needle = search.trim().toLowerCase();
		return tabSales.filter((s) => {
			if (dateBounds) {
				const t = new Date(s.soldAt).getTime();
				if (Number.isNaN(t) || t < dateBounds.start.getTime() || t > dateBounds.end.getTime()) {
					return false;
				}
			}
			if (needle) {
				const haystack = [s.itemName, s.brand, s.category, s.productCategory, s.batchNumber]
					.filter(Boolean)
					.join(" ")
					.toLowerCase();
				if (!haystack.includes(needle)) return false;
			}
			return true;
		});
	}, [tabSales, dateBounds, search]);

	// Revenue for exactly what's on screen, so the cards always match the rows.
	const revenue = React.useMemo(() => filtered.reduce((sum, s) => sum + saleTotal(s), 0), [filtered]);
	const unitsSold = React.useMemo(
		() => filtered.reduce((sum, s) => sum + (Number(s.quantity) || 0), 0),
		[filtered]
	);
	const avgSaleValue = filtered.length ? revenue / filtered.length : 0;

	// The window immediately before the current one, same length — gives the
	// revenue card a real "+N% vs last period" instead of a static number.
	// Only meaningful for a bounded range; "All time" has no "before" to
	// compare against.
	const revenueChange = React.useMemo(() => {
		if (!dateBounds) return undefined;
		const spanMs = dateBounds.end.getTime() - dateBounds.start.getTime();
		const prevStart = dateBounds.start.getTime() - spanMs - 1;
		const prevEnd = dateBounds.start.getTime() - 1;
		const prevRevenue = tabSales.reduce((sum, s) => {
			const t = new Date(s.soldAt).getTime();
			if (Number.isNaN(t) || t < prevStart || t > prevEnd) return sum;
			return sum + saleTotal(s);
		}, 0);
		if (!prevRevenue) return undefined;
		return Math.round(((revenue - prevRevenue) / prevRevenue) * 100);
	}, [tabSales, dateBounds, revenue]);

	// Whichever single product brought in the most money in the current
	// filters — the "what's actually working" card.
	const topSeller = React.useMemo(() => {
		const totals = new Map();
		for (const s of filtered) {
			const key = s.itemName || "Unnamed";
			totals.set(key, (totals.get(key) || 0) + saleTotal(s));
		}
		let best = null;
		for (const [name, total] of totals) {
			if (!best || total > best.total) best = { name, total };
		}
		return best;
	}, [filtered]);

	const table = useTable({
		features,
		data: filtered,
		columns,
		state: { sorting, columnVisibility, rowSelection, columnFilters, pagination },
		getRowId: (row) => row.id,
		enableRowSelection: true,
		onRowSelectionChange: setRowSelection,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		onColumnVisibilityChange: setColumnVisibility,
		onPaginationChange: setPagination,
	});

	const handleExport = React.useCallback(() => {
		if (!filtered.length) {
			toast.error("Nothing to export");
			return;
		}
		const headers = [
			"Date",
			"Item",
			"Brand",
			"Type",
			"Category",
			"Batch",
			"Quantity",
			"Unit",
			"Unit price",
			"Total",
		];
		const rows = filtered.map((s) => [
			formatDate(s.soldAt),
			s.itemName,
			s.brand,
			s.category,
			s.productCategory,
			s.batchNumber,
			s.quantity ?? 0,
			s.unit,
			s.unitPrice ?? 0,
			saleTotal(s),
		]);
		const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
		const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");

		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `sales-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);
		toast.success(`Exported ${rows.length} sale${rows.length === 1 ? "" : "s"}`);
	}, [filtered]);

	return (
		<div className="flex w-full flex-col gap-6">
			<StatCardDeck>
				<StatCard
					tone="green"
					label="Total Revenue"
					sublabel={`${filtered.length} sale${filtered.length === 1 ? "" : "s"}`}
					value={formatMoney(revenue)}
					change={revenueChange}
					footerStats={[{ direction: "up", label: `${unitsSold} units sold` }]}
				/>
				<StatCard
					tone="blue"
					label="Units Sold"
					sublabel={tab === "medication" ? "Medication" : "Items"}
					value={unitsSold.toLocaleString()}
					footerStats={[{ direction: "up", label: `${filtered.length} transactions` }]}
				/>
				<StatCard
					tone="amber"
					label="Avg. Sale Value"
					sublabel="Per transaction"
					value={formatMoney(avgSaleValue, { decimals: 2 })}
					footerStats={[]}
				/>
				<StatCard
					tone="violet"
					label="Top Seller"
					sublabel={topSeller ? formatMoney(topSeller.total) + " revenue" : "No sales yet"}
					value={topSeller?.name || "—"}
					footerStats={[]}
				/>
			</StatCardDeck>

			<div className="flex w-full flex-col gap-4">
				<Tabs value={tab} onValueChange={(value) => setFilter(() => setTab(value))}>
					<TabsList>
						{TABS.map((t) => (
							<TabsTrigger key={t.value} value={t.value} className="gap-1.5">
								{t.label}
								<span className="rounded bg-muted-foreground/15 px-1.5 py-0.5 text-xs tabular-nums">
									{tabCounts[t.value] ?? 0}
								</span>
							</TabsTrigger>
						))}
					</TabsList>
				</Tabs>

				<div className="flex flex-wrap items-center justify-between gap-2">
					<div className="flex flex-wrap items-center gap-2">
						<InputGroup className="w-full sm:w-64">
							<InputGroupAddon align="inline-start">
								<IconSearch className="size-4 text-muted-foreground" />
							</InputGroupAddon>
							<InputGroupInput
								placeholder="Search item, brand, category…"
								value={search}
								onChange={(e) => setFilter(() => setSearch(e.target.value))}
								aria-label="Search sales"
							/>
							{search && (
								<InputGroupAddon align="inline-end">
									<InputGroupButton
										type="button"
										size="icon-xs"
										onClick={() => setFilter(() => setSearch(""))}
									>
										<IconX className="size-3.5" />
										<span className="sr-only">Clear search</span>
									</InputGroupButton>
								</InputGroupAddon>
							)}
						</InputGroup>
						<DateRangeFilter
							preset={rangePreset}
							onPresetChange={(value) => setFilter(() => setRangePreset(value))}
							customRange={customRange}
							onCustomRangeChange={(value) => setFilter(() => setCustomRange(value))}
						/>
						<span className="text-sm text-muted-foreground">
							{filtered.length} of {tabSales.length} sale{tabSales.length === 1 ? "" : "s"}
						</span>
					</div>

					<Button
						variant="outline"
						size="sm"
						className="h-9 gap-1.5"
						onClick={handleExport}
						disabled={!filtered.length}
					>
						<IconDownload className="size-3.5" />
						Export
					</Button>
				</div>

				<div className="overflow-x-auto rounded-lg border border-border/50 bg-background/40 backdrop-blur-sm">
					<div className="min-w-[980px]">
						<Table>
							<TableHeader className="sticky top-0 z-10 bg-muted/50 backdrop-blur-sm">
								{table.getHeaderGroups().map((headerGroup) => (
									<TableRow key={headerGroup.id}>
										{headerGroup.headers.map((header) => (
											<TableHead
												key={header.id}
												colSpan={header.colSpan}
												className="py-2.5 text-sm font-medium"
											>
												{header.isPlaceholder ? null : <FlexRender header={header} />}
											</TableHead>
										))}
									</TableRow>
								))}
							</TableHeader>
							<TableBody>
								{table.getRowModel().rows?.length ? (
									table.getRowModel().rows.map((row) => (
										<TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
											{row.getVisibleCells().map((cell) => (
												<TableCell key={cell.id} className="py-2.5 text-sm">
													<FlexRender cell={cell} />
												</TableCell>
											))}
										</TableRow>
									))
								) : (
									<TableRow>
										<TableCell
											colSpan={columns.length}
											className="h-24 text-center text-sm text-muted-foreground"
										>
											{loading
												? "Loading sales…"
												: tabSales.length
													? "No sales match these filters."
													: tab === "medication"
														? "No medication sold yet — use Mark sold on the Medication page."
														: "No items sold yet — use Mark sold on the Items page."}
										</TableCell>
									</TableRow>
								)}
							</TableBody>
						</Table>
					</div>
				</div>

				<div className="flex items-center justify-between px-1">
					<div className="hidden text-sm text-muted-foreground lg:block">
						{table.getFilteredSelectedRowModel().rows.length} of{" "}
						{table.getFilteredRowModel().rows.length} selected
					</div>
					<div className="flex w-full items-center gap-4 sm:w-auto sm:justify-end">
						<div className="hidden items-center gap-2 lg:flex">
							<Label htmlFor="sales-rows-per-page" className="text-sm font-medium">
								Rows
							</Label>
							<Select
								value={`${table.state.pagination.pageSize}`}
								onValueChange={(value) => table.setPageSize(Number(value))}
							>
								<SelectTrigger size="sm" className="w-20" id="sales-rows-per-page">
									<SelectValue placeholder={table.state.pagination.pageSize} />
								</SelectTrigger>
								<SelectContent side="top">
									{[10, 20, 30, 40, 50].map((pageSize) => (
										<SelectItem key={pageSize} value={`${pageSize}`}>
											{pageSize}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="flex w-fit items-center justify-center text-sm font-medium">
							Page {table.state.pagination.pageIndex + 1} of {table.getPageCount() || 1}
						</div>
						<div className="flex items-center gap-1">
							<Button
								variant="outline"
								className="hidden size-7 p-0 lg:flex"
								onClick={() => table.setPageIndex(0)}
								disabled={!table.getCanPreviousPage()}
							>
								<span className="sr-only">Go to first page</span>
								<IconChevronsLeft className="size-3.5" />
							</Button>
							<Button
								variant="outline"
								className="size-7 p-0"
								onClick={() => table.previousPage()}
								disabled={!table.getCanPreviousPage()}
							>
								<span className="sr-only">Go to previous page</span>
								<IconChevronLeft className="size-3.5" />
							</Button>
							<Button
								variant="outline"
								className="size-7 p-0"
								onClick={() => table.nextPage()}
								disabled={!table.getCanNextPage()}
							>
								<span className="sr-only">Go to next page</span>
								<IconChevronRight className="size-3.5" />
							</Button>
							<Button
								variant="outline"
								className="hidden size-7 p-0 lg:flex"
								onClick={() => table.setPageIndex(table.getPageCount() - 1)}
								disabled={!table.getCanNextPage()}
							>
								<span className="sr-only">Go to last page</span>
								<IconChevronsRight className="size-3.5" />
							</Button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
