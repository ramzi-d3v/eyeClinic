"use client";

import * as React from "react";
import {
	IconBuildingStore,
	IconCash,
	IconChevronLeft,
	IconChevronRight,
	IconChevronsLeft,
	IconChevronsRight,
	IconDotsVertical,
	IconDownload,
	IconPill,
	IconPlus,
	IconSearch,
	IconShoppingCart,
	IconTruck,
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

import { useMedicationBatches, getExpiryStatus } from "@/lib/medication-batches-store";
import { usePurchaseOrders } from "@/lib/purchase-orders-store";
import { useSales } from "@/lib/sales-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { AddMedicationDialog } from "@/components/inventory/add-medication-dialog";
import { Label } from "@/components/ui/label";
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
import {
	DetailEmpty,
	DetailField,
	DetailList,
	DetailListRow,
	DetailSection,
	DetailSheet,
	DetailStatCard,
	DetailTag,
} from "@/components/inventory/detail-sheet";
import { cn, formatMoney } from "@/lib/utils";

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

const formatDate = (value) => {
	if (!value) return "N/A";
	if (typeof value === "string") return value.slice(0, 10);
	const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
	return Number.isNaN(date.getTime()) ? "N/A" : date.toISOString().slice(0, 10);
};

const getExpiryColor = (status) => {
	switch (status) {
		case "Expired":
			return "bg-red-500/10 text-red-600 dark:text-red-400";
		case "Expiring soon":
			return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
		case "Good":
			return "bg-green-500/10 text-green-600 dark:text-green-400";
		default:
			return "bg-muted text-muted-foreground";
	}
};

const MED_LOW_STOCK_THRESHOLD = 20;

function stockStage(onHand) {
	if (onHand <= 0) return "Out of stock";
	if (onHand <= MED_LOW_STOCK_THRESHOLD) return "Low stock";
	return "In stock";
}

/**
 * A drug is the same product no matter how many times it's reordered, so
 * batches are grouped by name + form + dosage. Only *Received* batches are
 * counted as on-hand — a pending order hasn't physically arrived, and
 * treating it as stock would overstate what's actually on the shelf.
 */
function groupByDrug(batches) {
	const map = new Map();
	for (const b of batches) {
		const key = [b.drugName, b.form, b.dosage].join("|").toLowerCase();
		let group = map.get(key);
		if (!group) {
			group = {
				id: key,
				drugName: b.drugName,
				form: b.form,
				dosage: b.dosage,
				supplier: b.supplier,
				unit: b.unit,
				price: b.price,
				onHand: 0,
				incoming: 0,
				value: 0,
				batches: [],
				earliestExpiry: null,
			};
			map.set(key, group);
		}

		const qty = Number(b.quantity) || 0;
		if (b.status === "Received") {
			group.onHand += qty;
			group.value += qty * (Number(b.price) || 0);
			// Soonest expiry among stock actually on the shelf — that's the
			// date that determines when this drug needs attention.
			if (b.expiryDate && (!group.earliestExpiry || b.expiryDate < group.earliestExpiry)) {
				group.earliestExpiry = b.expiryDate;
			}
		} else if (b.status !== "Cancelled") {
			group.incoming += qty;
		}

		group.batches.push(b);
	}
	return [...map.values()];
}

// A merged group is backed by several received batches — spending `qty`
// against it walks them oldest-expiry-first, taking whatever each still
// has, so the per-batch records underneath stay accurate instead of one
// batch going negative while a sibling batch sits untouched.
//
// `group.batches` comes straight from the store, which is fetched newest
// `createdAt` first — spending in that raw order would sell today's
// delivery while an earlier batch expiring sooner sits on the shelf
// untouched. Sorting by expiry here (soonest first, no-expiry-date batches
// last) is what actually keeps stock from expiring unused.
function spendAcrossReceivedBatches(group, qty, apply) {
	const ordered = group.batches
		.filter((b) => b.status === "Received" && (Number(b.quantity) || 0) > 0)
		.sort((a, b) => {
			if (!a.expiryDate) return 1;
			if (!b.expiryDate) return -1;
			return a.expiryDate.localeCompare(b.expiryDate);
		});

	let remaining = qty;
	for (const b of ordered) {
		if (remaining <= 0) break;
		const available = Number(b.quantity) || 0;
		const take = Math.min(available, remaining);
		apply(b.id, take);
		remaining -= take;
	}
	return qty - remaining;
}

/**
 * MarkSoldDialog
 * The only way units leave Medication stock — dispenses a quantity across
 * whichever received batches of this drug still have some, oldest first.
 */
function MarkSoldDialog({ group, open, onOpenChange }) {
	const { markSold } = useMedicationBatches();
	const { markSoldUnits } = usePurchaseOrders();
	const { addSale } = useSales();
	const [qty, setQty] = React.useState(1);

	function handleOpenChange(next) {
		if (!next) setQty(1);
		onOpenChange(next);
	}

	if (!group) return null;

	const max = group.onHand;
	const safeQty = Math.max(1, Math.min(Number(qty) || 1, max || 1));

	async function handleSubmit(e) {
		e.preventDefault();
		let sold = 0;
		// spendAcrossReceivedBatches needs async-aware application, so collect
		// the (id, take) pairs first and apply them in sequence.
		const plan = [];
		spendAcrossReceivedBatches(group, safeQty, (id, take) => plan.push({ id, take }));
		let failed = false;
		for (const { id, take } of plan) {
			const { didSucceed } = await markSold(id, take);
			if (didSucceed) {
				sold += take;
				// Each batch can trace back to a different purchase order, so
				// the credit goes against whichever order that specific batch
				// was linked to, not the drug as a whole.
				const batch = group.batches.find((b) => b.id === id);
				if (batch?.purchaseOrderId) markSoldUnits(batch.purchaseOrderId, take);
			} else {
				failed = true;
			}
		}
		// The sale itself, logged as its own record for the Purchased page.
		// Only what actually came off stock is recorded, so a partial
		// failure above never books units that didn't move.
		if (sold > 0) {
			// `group.batches[0]` is just whichever batch happened to load
			// first — not necessarily one this sale touched. The batch(es) the
			// sale actually drew from are exactly the ids in `plan`.
			const touchedBatches = plan
				.map(({ id }) => group.batches.find((b) => b.id === id))
				.filter(Boolean);
			const primaryBatch = touchedBatches[0];
			const batchNumberLabel =
				touchedBatches.length > 1
					? `${primaryBatch?.batchNumber || "—"} +${touchedBatches.length - 1} more`
					: primaryBatch?.batchNumber || "";

			await addSale({
				itemName: [group.drugName, group.dosage].filter(Boolean).join(" "),
				brand: group.form || "",
				category: "Medication",
				// Medication doesn't have the optical side's dynamic category
				// concept (it has Form/Dosage instead) — left blank rather than
				// mislabeled, so the Sales page shows "—" instead of a guess.
				productCategory: "",
				quantity: sold,
				unit: group.unit || "",
				unitPrice: Number(group.price) || 0,
				batchId: primaryBatch?.id || null,
				batchNumber: batchNumberLabel,
			});
			toast.success(`${sold} × ${group.drugName} marked sold`);
		}
		if (failed) toast.error("Some units couldn't be updated — try again.");
		handleOpenChange(false);
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="sm:max-w-sm">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<IconShoppingCart className="size-5 text-primary" />
						Mark sold
					</DialogTitle>
					<DialogDescription>
						Records the sale and removes these units from stock for {group.drugName}.
					</DialogDescription>
				</DialogHeader>
				<form id={`med-sold-form-${group.id}`} onSubmit={handleSubmit} className="flex flex-col gap-4">
					<div className="flex flex-col gap-3">
						<Label htmlFor={`med-sold-qty-${group.id}`}>Quantity sold</Label>
						<div className="flex items-center gap-2">
							<Button
								type="button"
								variant="outline"
								size="icon"
								className="size-8 shrink-0"
								disabled={safeQty <= 1}
								onClick={() => setQty((q) => Math.max(1, (Number(q) || 1) - 1))}
							>
								<span aria-hidden>−</span>
								<span className="sr-only">Decrease quantity</span>
							</Button>
							<Input
								id={`med-sold-qty-${group.id}`}
								name="quantity"
								type="number"
								min="1"
								max={max}
								value={qty}
								onChange={(e) => setQty(e.target.value)}
								className="text-center"
							/>
							<Button
								type="button"
								variant="outline"
								size="icon"
								className="size-8 shrink-0"
								disabled={safeQty >= max}
								onClick={() => setQty((q) => Math.min(max, (Number(q) || 1) + 1))}
							>
								<span aria-hidden>+</span>
								<span className="sr-only">Increase quantity</span>
							</Button>
						</div>
						<p className="text-xs text-muted-foreground">{max} {group.unit || "units"} on hand</p>
					</div>
				</form>
				<DialogFooter>
					<DialogClose render={<Button variant="outline">Cancel</Button>} />
					<Button type="submit" form={`med-sold-form-${group.id}`}>
						<IconShoppingCart className="mr-2 size-3.5" />
						Mark {safeQty} sold
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function MedicationStockViewerDialog({ group, open, onOpenChange }) {
	if (!group) return null;

	const stage = stockStage(group.onHand);
	const expiryStatus = getExpiryStatus({ expiryDate: group.earliestExpiry });
	const stockTone = stage === "In stock" ? "green" : stage === "Low stock" ? "amber" : "red";
	const expiryTone =
		expiryStatus === "Expired" ? "red" : expiryStatus === "Expiring soon" ? "amber" : "green";

	return (
		<DetailSheet
			open={open}
			onOpenChange={onOpenChange}
			subtitle={group.form}
			title={group.drugName}
			tags={[
				<DetailTag key="stock" tone={stockTone}>
					{stage}
				</DetailTag>,
				<DetailTag key="expiry" tone={expiryTone}>
					{expiryStatus}
				</DetailTag>,
			]}
			aside={[
				<DetailStatCard
					key="onHand"
					icon={<IconPill className="size-3.5" />}
					label="On hand"
					value={`${group.onHand} ${group.unit || ""}`}
				/>,
				<DetailStatCard
					key="value"
					icon={<IconCash className="size-3.5" />}
					label="Stock value"
					value={formatMoney(group.value)}
				/>,
			]}
		>
			<DetailSection title="Stock">
				<DetailField label="On hand" value={`${group.onHand} ${group.unit || ""}`} />
				<DetailField label="Incoming" value={`${group.incoming} ${group.unit || ""}`} />
				<DetailField label="Batches" value={group.batches.length} />
			</DetailSection>

			<DetailSection title="Product">
				<DetailField label="Form" value={group.form || "—"} />
				<DetailField label="Supplier" value={group.supplier || "—"} />
				<DetailField label="Earliest expiry" value={formatDate(group.earliestExpiry)} />
			</DetailSection>

			<DetailSection title={`Batches (${group.batches.length})`}>
				{group.batches.length ? (
					<DetailList>
						{group.batches.map((b) => (
							<DetailListRow
								key={b.id}
								title={`${b.batchNumber} · ${b.quantity ?? 0} ${b.unit || ""}`}
								meta={b.status}
							/>
						))}
					</DetailList>
				) : (
					<DetailEmpty>No batches recorded for this drug.</DetailEmpty>
				)}
			</DetailSection>
		</DetailSheet>
	);
}

function buildColumns({ onView, onSell }) {
	return columnHelper.columns([
		columnHelper.accessor("drugName", {
			header: "Drug",
			cell: ({ row }) => (
				<Button
					variant="link"
					className="h-auto p-0 text-left font-medium"
					onClick={() => onView(row.original)}
				>
					<IconPill className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
					<span className="flex flex-col items-start">
						<span className="truncate">{row.original.drugName}</span>
						<span className="text-xs font-normal text-muted-foreground">
							{row.original.form}
							{row.original.dosage ? ` · ${row.original.dosage}` : ""}
						</span>
					</span>
				</Button>
			),
			enableHiding: false,
		}),
		columnHelper.accessor("onHand", {
			header: () => <div className="w-full text-right">On hand</div>,
			cell: ({ row }) => (
				<div className="flex items-center justify-end gap-1 tabular-nums">
					<span>{row.original.onHand}</span>
					<span className="text-[11px] text-muted-foreground">{row.original.unit}</span>
				</div>
			),
		}),
		columnHelper.display({
			id: "incoming",
			header: () => <div className="w-full text-right">Incoming</div>,
			cell: ({ row }) =>
				row.original.incoming > 0 ? (
					<div className="flex items-center justify-end gap-1 tabular-nums text-muted-foreground">
						<IconTruck className="size-3.5 shrink-0" />
						{row.original.incoming}
					</div>
				) : (
					<div className="text-right text-muted-foreground">—</div>
				),
		}),
		columnHelper.display({
			id: "stock",
			header: "Stock",
			cell: ({ row }) => {
				const stage = stockStage(row.original.onHand);
				return (
					<Badge
						className={cn(
							"px-1.5 text-[11px]",
							stage === "In stock"
								? "bg-green-500/10 text-green-600 dark:text-green-400"
								: stage === "Low stock"
									? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
									: "bg-red-500/10 text-red-600 dark:text-red-400"
						)}
					>
						{stage}
					</Badge>
				);
			},
		}),
		columnHelper.display({
			id: "expiry",
			header: "Earliest expiry",
			cell: ({ row }) => {
				const status = getExpiryStatus({ expiryDate: row.original.earliestExpiry });
				return (
					<div className="flex flex-col gap-0.5">
						<span className="text-xs">{formatDate(row.original.earliestExpiry)}</span>
						<Badge className={cn("w-fit px-1.5 text-[10px]", getExpiryColor(status))}>{status}</Badge>
					</div>
				);
			},
		}),
		columnHelper.display({
			id: "value",
			header: () => <div className="w-full text-right">Value</div>,
			cell: ({ row }) => (
				<div className="text-right tabular-nums">{formatMoney(row.original.value)}</div>
			),
		}),
		columnHelper.display({
			id: "supplier",
			header: "Supplier",
			cell: ({ row }) => (
				<div className="flex items-center gap-1 text-muted-foreground">
					<IconBuildingStore className="hidden size-3.5 shrink-0 sm:inline" />
					<span className="truncate">{row.original.supplier || "—"}</span>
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
						<DropdownMenuContent align="end" className="w-44">
							<DropdownMenuItem onClick={() => onView(row.original)}>View</DropdownMenuItem>
							<DropdownMenuItem
								disabled={row.original.onHand <= 0}
								onClick={() => onSell(row.original)}
							>
								<IconShoppingCart className="size-3.5" />
								Mark sold
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
			),
		}),
	]);
}

export function MedicationStockTable() {
	const { batches, loading } = useMedicationBatches();
	const [stockFilter, setStockFilter] = React.useState("all");
	const [search, setSearch] = React.useState("");
	const [columnVisibility, setColumnVisibility] = React.useState({});
	const [columnFilters, setColumnFilters] = React.useState([]);
	const [sorting, setSorting] = React.useState([]);
	const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });
	const [viewingGroup, setViewingGroup] = React.useState(null);
	const [viewOpen, setViewOpen] = React.useState(false);
	const [sellGroup, setSellGroup] = React.useState(null);
	const [sellOpen, setSellOpen] = React.useState(false);

	const handleSell = React.useCallback((group) => {
		setSellGroup(group);
		setSellOpen(true);
	}, []);


	const columns = React.useMemo(
		() =>
			buildColumns({
				onView: (group) => {
					setViewingGroup(group);
					setViewOpen(true);
				},
				onSell: handleSell,
			}),
		[handleSell]
	);

	const grouped = React.useMemo(() => groupByDrug(batches), [batches]);

	const filtered = React.useMemo(() => {
		const needle = search.trim().toLowerCase();
		return grouped.filter((g) => {
			if (stockFilter !== "all" && stockStage(g.onHand) !== stockFilter) return false;
			if (needle) {
				const haystack = [g.drugName, g.form, g.dosage, g.supplier]
					.filter(Boolean)
					.join(" ")
					.toLowerCase();
				if (!haystack.includes(needle)) return false;
			}
			return true;
		});
	}, [grouped, stockFilter, search]);

	// Stock-stage counts for the filter pills, mirroring the status pill
	// pattern used by the batches and glasses tables.
	const stockCounts = React.useMemo(() => {
		const counts = { all: grouped.length, "In stock": 0, "Low stock": 0, "Out of stock": 0 };
		grouped.forEach((g) => {
			counts[stockStage(g.onHand)] += 1;
		});
		return counts;
	}, [grouped]);

	const handleExport = React.useCallback(() => {
		if (filtered.length === 0) {
			toast.error("No data to export");
			return;
		}
		const headers = ["Drug", "Form", "On hand", "Incoming", "Stock", "Value", "Supplier"];
		const rows = filtered.map((g) => [
			g.drugName,
			g.form || "",
			g.onHand,
			g.incoming,
			stockStage(g.onHand),
			g.value,
			g.supplier || "",
		]);
		const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
		const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");
		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `medication-stock-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);
		toast.success(`Exported ${rows.length} drug${rows.length === 1 ? "" : "s"}`);
	}, [filtered]);

	const table = useTable({
		features,
		data: filtered,
		columns,
		state: { sorting, columnVisibility, columnFilters, pagination },
		getRowId: (row) => row.id,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		onColumnVisibilityChange: setColumnVisibility,
		onPaginationChange: setPagination,
	});

	const STOCK_STAGES = ["In stock", "Low stock", "Out of stock"];

	return (
		<div className="flex w-full flex-col gap-4">
			<div className="flex flex-col gap-3 px-4 lg:px-6">
				<div className="flex flex-wrap items-center gap-3">
					{/* Search */}
					<div className="relative flex-1 min-w-[180px] max-w-xs">
						<IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							placeholder="Search drug, form, supplier..."
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							className="h-9 pl-9 pr-8 bg-background/60 border-border/50"
						/>
						{search && (
							<button
								onClick={() => setSearch("")}
								className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
							>
								<IconX className="size-3.5" />
							</button>
						)}
					</div>

					{/* Stock filter pills */}
					<div className="flex flex-wrap items-center gap-1.5">
						<button
							onClick={() => setStockFilter("all")}
							className={cn(
								"flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
								stockFilter === "all"
									? "bg-primary/10 text-primary"
									: "text-muted-foreground hover:bg-muted/50"
							)}
						>
							All
							<span className="text-xs text-muted-foreground">{stockCounts.all}</span>
						</button>
						{STOCK_STAGES.map((stage) => {
							const isActive = stockFilter === stage;
							const color =
								stage === "In stock" ? "green" : stage === "Low stock" ? "amber" : "red";
							return (
								<button
									key={stage}
									onClick={() => setStockFilter(isActive ? "all" : stage)}
									className={cn(
										"flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
										isActive
											? `bg-${color}-500/10 text-${color}-600 dark:text-${color}-400`
											: "text-muted-foreground hover:bg-muted/50"
									)}
								>
									{stage}
									<span className="text-xs text-muted-foreground">{stockCounts[stage]}</span>
								</button>
							);
						})}
					</div>

					{/* Action buttons */}
					<div className="ml-auto flex items-center gap-2">
						<Button
							variant="outline"
							size="sm"
							className="h-9 gap-1.5 px-3"
							onClick={handleExport}
						>
							<IconDownload className="size-4" />
							Export
						</Button>
						<AddMedicationDialog
							trigger={
								<Button size="sm" className="h-9 gap-1.5 px-3">
									<IconPlus className="size-4" />
									Add medication
								</Button>
							}
						/>
					</div>
				</div>
			</div>

			<div className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6">
			<div className="overflow-x-auto rounded-lg border border-border/50 bg-background/40 backdrop-blur-sm">
				<div className="min-w-[900px]">
					<Table>
						<TableHeader className="sticky top-0 z-10 bg-muted/50 backdrop-blur-sm">
							{table.getHeaderGroups().map((headerGroup) => (
								<TableRow key={headerGroup.id}>
									{headerGroup.headers.map((header) => (
										<TableHead key={header.id} colSpan={header.colSpan} className="py-2.5 text-sm font-medium">
											{header.isPlaceholder ? null : <FlexRender header={header} />}
										</TableHead>
									))}
								</TableRow>
							))}
						</TableHeader>
						<TableBody>
							{table.getRowModel().rows?.length ? (
								table.getRowModel().rows.map((row) => (
									<TableRow key={row.id}>
										{row.getVisibleCells().map((cell) => (
											<TableCell key={cell.id} className="py-2.5 text-sm">
												<FlexRender cell={cell} />
											</TableCell>
										))}
									</TableRow>
								))
							) : (
								<TableRow>
									<TableCell colSpan={columns.length} className="h-24 text-center text-sm text-muted-foreground">
										{loading
											? "Loading medication…"
											: "No medication yet — register a batch to get started."}
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
			</div>

			<div className="flex items-center justify-between px-1">
				<div className="hidden text-sm text-muted-foreground lg:block">
					{filtered.length} of {grouped.length} drug{grouped.length === 1 ? "" : "s"}
				</div>
				<div className="flex w-full items-center gap-4 sm:w-auto sm:justify-end">
					<div className="hidden items-center gap-2 lg:flex">
						<Label htmlFor="med-rows-per-page" className="text-sm font-medium">
							Rows
						</Label>
						<Select
							value={`${table.state.pagination.pageSize}`}
							onValueChange={(value) => table.setPageSize(Number(value))}
						>
							<SelectTrigger size="sm" className="w-20" id="med-rows-per-page">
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

			<MedicationStockViewerDialog
				group={viewingGroup}
				open={viewOpen}
				onOpenChange={setViewOpen}
			/>
			{sellGroup && (
				<MarkSoldDialog key={sellGroup.id} group={sellGroup} open={sellOpen} onOpenChange={setSellOpen} />
			)}
		</div>
	);
}
