// components/inventory/all-batches-table.jsx
"use client";

// A single combined table for the /shop/batches overview — merges inventory
// batches (glasses) and medication batches into one row list, tagged by
// `type`, so there's one table instead of two stacked ones. Edits/status
// changes/deletes route to the correct store (useInventory vs
// useMedicationBatches) based on each row's type.

import * as React from "react";
import {
	IconBarcode,
	IconBox,
	IconCircleCheck,
	IconClock,
	IconDotsVertical,
	IconDownload,
	IconPencil,
	IconSearch,
	IconTrash,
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
	rowSortingFeature,
	tableFeatures,
	useTable,
} from "@tanstack/react-table";
import { toast } from "sonner";

import { useInventory } from "@/lib/inventory-store";
import { useMedicationBatches, getExpiryStatus } from "@/lib/medication-batches-store";
import { AddBatchDialog } from "@/components/inventory/add-batch-dialog";
import { AddMedicationBatchDialog } from "@/components/inventory/add-medication-batch-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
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
import { cn, formatMoney } from "@/lib/utils";
import { formatDate } from "@/lib/shop-store";

const features = tableFeatures({
	columnFilteringFeature,
	columnVisibilityFeature,
	rowPaginationFeature,
	rowSortingFeature,
	filteredRowModel: createFilteredRowModel(),
	paginatedRowModel: createPaginatedRowModel(),
	sortedRowModel: createSortedRowModel(),
});

const columnHelper = createColumnHelper();

const TYPE_OPTIONS = [
	{ value: "Inventory", label: "Inventory" },
	{ value: "Medication", label: "Medication" },
];

const STATUS_OPTIONS = [
	{ value: "Pending", label: "Pending" },
	{ value: "In transit", label: "In transit" },
	{ value: "Received", label: "Received" },
];

const getStatusColor = (status) => {
	const colors = {
		Received: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
		"In transit": "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
		Pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
	};
	return colors[status] || "bg-muted text-muted-foreground border-transparent";
};

const getStatusIcon = (status) => {
	if (status === "Received") return <IconCircleCheck className="size-3.5" />;
	if (status === "In transit") return <IconTruck className="size-3.5" />;
	return <IconClock className="size-3.5" />;
};

const LOW_STOCK_THRESHOLD = 20;

const getBatchStockStatus = (quantity) => {
	const qty = Number(quantity) || 0;
	if (qty <= 0) return "Out of stock";
	if (qty <= LOW_STOCK_THRESHOLD) return "Low stock";
	return "In stock";
};

const getBatchStockColor = (stockStatus) => {
	const colors = {
		"Out of stock": "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
		"Low stock": "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
		"In stock": "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
	};
	return colors[stockStatus] || colors["In stock"];
};

const getExpiryColor = (status) => {
	const colors = {
		Expired: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
		"Expiring soon": "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
		Good: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
		"No expiry set": "bg-muted/50 text-muted-foreground border-muted",
	};
	return colors[status] || colors["No expiry set"];
};

/** Normalizes an inventory batch and a medication batch into one row shape. */
function toRow(batch, type) {
	if (type === "Medication") {
		return {
			id: batch.id,
			type,
			batchNumber: batch.batchNumber,
			name: batch.drugName,
			meta: batch.form || "—",
			quantity: batch.quantity,
			unit: batch.unit,
			price: batch.price,
			status: batch.status,
			expiry: getExpiryStatus(batch),
			updatedAt: batch.updatedAt,
			original: batch,
		};
	}
	return {
		id: batch.id,
		type,
		batchNumber: batch.batchNumber,
		name: batch.category || "Glasses",
		meta: batch.unit || "Pieces",
		quantity: batch.quantity,
		unit: batch.unit,
		price: batch.sellingPrice,
		status: batch.status,
		expiry: null,
		updatedAt: batch.updatedAt,
		original: batch,
	};
}

function buildColumns({ onUpdateStatus, onDelete }) {
	return columnHelper.columns([
		columnHelper.accessor("batchNumber", {
			header: "Batch #",
			cell: ({ row }) => (
				<span className="flex items-center font-mono text-sm font-medium">
					<IconBarcode className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
					{row.original.batchNumber}
				</span>
			),
			enableHiding: false,
		}),
		columnHelper.accessor("type", {
			header: "Type",
			cell: ({ row }) => (
				<Badge
					variant="outline"
					className={cn(
						"px-1.5 text-xs",
						row.original.type === "Medication"
							? "border-purple-500/30 text-purple-600 dark:text-purple-400 bg-purple-500/10"
							: "border-blue-500/30 text-blue-600 dark:text-blue-400 bg-blue-500/10"
					)}
				>
					{row.original.type}
				</Badge>
			),
		}),
		columnHelper.accessor("name", {
			header: "Item",
			cell: ({ row }) => (
				<div className="flex flex-col">
					<span className="font-medium">{row.original.name}</span>
					<span className="text-xs text-muted-foreground">{row.original.meta}</span>
				</div>
			),
		}),
		columnHelper.accessor("quantity", {
			header: "Qty",
			cell: ({ row }) => (
				<div className="flex items-center gap-1 text-sm whitespace-nowrap">
					<IconBox className="size-3.5 shrink-0 text-muted-foreground" />
					<span>{row.original.quantity ?? 0}</span>
					<span className="text-[11px] text-muted-foreground">{row.original.unit || "pcs"}</span>
				</div>
			),
		}),
		columnHelper.accessor("price", {
			header: "Price",
			cell: ({ row }) => (
				<span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
					{formatMoney(row.original.price, { decimals: 2 })}
				</span>
			),
		}),
		columnHelper.accessor("status", {
			header: "Status",
			cell: ({ row }) => (
				<Badge className={cn("gap-1 px-2 py-0.5 text-xs border", getStatusColor(row.original.status))}>
					{getStatusIcon(row.original.status)}
					{row.original.status}
				</Badge>
			),
		}),
		columnHelper.display({
			id: "stock",
			header: "Stock",
			cell: ({ row }) => {
				const stockStatus = getBatchStockStatus(row.original.quantity);
				return (
					<div className="flex flex-col gap-1">
						<Badge className={cn("w-fit gap-1 px-2 py-0.5 text-xs border", getBatchStockColor(stockStatus))}>
							{stockStatus}
						</Badge>
						{row.original.expiry && (
							<Badge className={cn("w-fit px-1.5 py-0 text-[10px] border", getExpiryColor(row.original.expiry))}>
								{row.original.expiry}
							</Badge>
						)}
					</div>
				);
			},
		}),
		columnHelper.accessor("updatedAt", {
			header: "Updated",
			cell: ({ row }) => (
				<span className="text-sm text-muted-foreground">{formatDate(row.original.updatedAt)}</span>
			),
		}),
		columnHelper.display({
			id: "actions",
			header: () => <div className="text-right">Actions</div>,
			cell: ({ row }) => {
				const r = row.original;
				const EditDialog = r.type === "Medication" ? AddMedicationBatchDialog : AddBatchDialog;
				return (
					<div className="flex items-center justify-end gap-1">
						<EditDialog
							batch={r.original}
							trigger={
								<Button variant="outline" size="sm" className="h-7 gap-1 px-2 text-xs">
									<IconPencil className="size-3.5" />
									<span>Edit</span>
								</Button>
							}
						/>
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
								{r.status !== "Received" && (
									<DropdownMenuItem onClick={() => onUpdateStatus(r, "Received")}>
										<IconCircleCheck className="size-3.5 mr-2 text-green-600" />
										Mark as Received
									</DropdownMenuItem>
								)}
								{r.status !== "In transit" && (
									<DropdownMenuItem onClick={() => onUpdateStatus(r, "In transit")}>
										<IconTruck className="size-3.5 mr-2 text-blue-600" />
										Mark as In transit
									</DropdownMenuItem>
								)}
								<DropdownMenuSeparator />
								<DropdownMenuItem variant="destructive" onClick={() => onDelete(r)}>
									<IconTrash className="size-3.5 mr-2" />
									Delete
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);
			},
		}),
	]);
}

export function AllBatchesTable() {
	const { batches: inventoryBatches, updateBatch: updateInventoryBatch, removeBatch: removeInventoryBatch, loading: inventoryLoading } = useInventory();
	const { batches: medicationBatches, updateBatch: updateMedicationBatch, removeBatch: removeMedicationBatch, loading: medicationLoading } = useMedicationBatches();

	const [searchQuery, setSearchQuery] = React.useState("");
	const [typeFilter, setTypeFilter] = React.useState("all");
	const [statusFilter, setStatusFilter] = React.useState("all");
	const [columnVisibility, setColumnVisibility] = React.useState({});
	const [columnFilters, setColumnFilters] = React.useState([]);
	const [sorting, setSorting] = React.useState([]);
	const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });

	const allRows = React.useMemo(() => {
		return [
			...inventoryBatches.map((b) => toRow(b, "Inventory")),
			...medicationBatches.map((b) => toRow(b, "Medication")),
		];
	}, [inventoryBatches, medicationBatches]);

	const filtered = React.useMemo(() => {
		return allRows.filter((r) => {
			if (searchQuery) {
				const search = searchQuery.toLowerCase();
				const haystack = [r.batchNumber, r.name, r.meta].filter(Boolean).join(" ").toLowerCase();
				if (!haystack.includes(search)) return false;
			}
			if (typeFilter !== "all" && r.type !== typeFilter) return false;
			if (statusFilter !== "all" && r.status !== statusFilter) return false;
			return true;
		});
	}, [allRows, searchQuery, typeFilter, statusFilter]);

	const typeCounts = React.useMemo(() => {
		const counts = { all: allRows.length };
		TYPE_OPTIONS.forEach((opt) => {
			counts[opt.value] = allRows.filter((r) => r.type === opt.value).length;
		});
		return counts;
	}, [allRows]);

	const statusCounts = React.useMemo(() => {
		const counts = { all: filtered.length };
		STATUS_OPTIONS.forEach((opt) => {
			counts[opt.value] = allRows.filter((r) => r.status === opt.value).length;
		});
		return counts;
	}, [allRows, filtered.length]);

	const handleUpdateStatus = React.useCallback(
		async (row, status) => {
			const update = row.type === "Medication" ? updateMedicationBatch : updateInventoryBatch;
			const { didSucceed } = await update(row.id, {
				status,
				receivedDate: status === "Received" ? new Date().toISOString().slice(0, 10) : null,
			});
			if (didSucceed) toast.success(`Batch marked as ${status.toLowerCase()}`);
			else toast.error("Couldn't update that batch — try again.");
		},
		[updateInventoryBatch, updateMedicationBatch]
	);

	const handleDelete = React.useCallback(
		async (row) => {
			const remove = row.type === "Medication" ? removeMedicationBatch : removeInventoryBatch;
			const { didSucceed } = await remove(row.id);
			if (didSucceed) toast.success("Batch deleted");
			else toast.error("Couldn't delete that batch — try again.");
		},
		[removeInventoryBatch, removeMedicationBatch]
	);

	const handleExportCSV = React.useCallback(() => {
		if (!filtered.length) {
			toast.error("No data to export");
			return;
		}
		const headers = ["Batch Number", "Type", "Item", "Quantity", "Price", "Status", "Updated"];
		const rows = filtered.map((r) => [
			r.batchNumber,
			r.type,
			r.name,
			r.quantity || 0,
			r.price || 0,
			r.status,
			formatDate(r.updatedAt),
		]);
		const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
		const csv = [headers, ...rows].map((row) => row.map(escape).join(",")).join("\n");
		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `batches-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);
		toast.success(`Exported ${rows.length} batch${rows.length === 1 ? "" : "es"}`);
	}, [filtered]);

	const columns = React.useMemo(
		() => buildColumns({ onUpdateStatus: handleUpdateStatus, onDelete: handleDelete }),
		[handleUpdateStatus, handleDelete]
	);

	const table = useTable({
		features,
		data: filtered,
		columns,
		state: { sorting, columnVisibility, columnFilters, pagination },
		getRowId: (row) => `${row.type}-${row.id}`,
		onSortingChange: setSorting,
		onColumnFiltersChange: setColumnFilters,
		onColumnVisibilityChange: setColumnVisibility,
		onPaginationChange: setPagination,
	});

	const loading = inventoryLoading || medicationLoading;

	return (
		<div className="flex w-full flex-col gap-4">
			{/* Filter bar */}
			<div className="flex flex-col gap-3 px-4 lg:px-6">
				<div className="flex flex-wrap items-center gap-3">
					{/* Search */}
					<div className="relative flex-1 min-w-[180px] max-w-xs">
						<IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							placeholder="Search batch, item…"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							className="h-9 pl-9 pr-8 bg-background/60 border-border/50"
						/>
						{searchQuery && (
							<button
								onClick={() => setSearchQuery("")}
								className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
							>
								<IconX className="size-3.5" />
							</button>
						)}
					</div>

					{/* Type filter pills */}
					<div className="flex flex-wrap items-center gap-1.5">
						<button
							onClick={() => setTypeFilter("all")}
							className={cn(
								"flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
								typeFilter === "all" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50"
							)}
						>
							All
							<span className="text-xs text-muted-foreground">{typeCounts.all}</span>
						</button>
						{TYPE_OPTIONS.map((opt) => {
							const isActive = typeFilter === opt.value;
							return (
								<button
									key={opt.value}
									onClick={() => setTypeFilter(isActive ? "all" : opt.value)}
									className={cn(
										"flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
										isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50"
									)}
								>
									{opt.label}
									<span className="text-xs text-muted-foreground">{typeCounts[opt.value]}</span>
								</button>
							);
						})}
					</div>

					{/* Status filter pills */}
					<div className="flex flex-wrap items-center gap-1.5 border-l border-border/50 pl-3">
						{STATUS_OPTIONS.map((opt) => {
							const isActive = statusFilter === opt.value;
							return (
								<button
									key={opt.value}
									onClick={() => setStatusFilter(isActive ? "all" : opt.value)}
									className={cn(
										"flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
										isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50"
									)}
								>
									{opt.label}
									<span className="text-xs text-muted-foreground">{statusCounts[opt.value]}</span>
								</button>
							);
						})}
					</div>

					{/* Actions */}
					<div className="ml-auto flex items-center gap-2">
						<Button variant="outline" size="sm" className="h-9 gap-1.5 px-3" onClick={handleExportCSV}>
							<IconDownload className="size-4" />
							Export
						</Button>
					</div>
				</div>

				{/* Active filters */}
				{(typeFilter !== "all" || statusFilter !== "all" || searchQuery) && (
					<div className="flex flex-wrap items-center gap-1.5">
						<span className="text-sm text-muted-foreground">Active filters:</span>
						{searchQuery && (
							<Badge variant="secondary" className="h-6 gap-1 text-xs">
								Search: {searchQuery}
								<button onClick={() => setSearchQuery("")} className="hover:text-destructive">
									<IconX className="size-3" />
								</button>
							</Badge>
						)}
						{typeFilter !== "all" && (
							<Badge variant="secondary" className="h-6 gap-1 text-xs">
								{typeFilter}
								<button onClick={() => setTypeFilter("all")} className="hover:text-destructive">
									<IconX className="size-3" />
								</button>
							</Badge>
						)}
						{statusFilter !== "all" && (
							<Badge variant="secondary" className="h-6 gap-1 text-xs">
								{statusFilter}
								<button onClick={() => setStatusFilter("all")} className="hover:text-destructive">
									<IconX className="size-3" />
								</button>
							</Badge>
						)}
						<Button
							variant="ghost"
							size="sm"
							className="h-6 px-2 text-xs"
							onClick={() => {
								setSearchQuery("");
								setTypeFilter("all");
								setStatusFilter("all");
							}}
						>
							Clear all
						</Button>
					</div>
				)}
			</div>

			{/* Table */}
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
											{loading ? "Loading batches…" : "No batches found."}
										</TableCell>
									</TableRow>
								)}
							</TableBody>
						</Table>
					</div>
				</div>

				{/* Pagination */}
				<div className="flex items-center justify-between px-1">
					<div className="hidden text-sm text-muted-foreground lg:block">
						{filtered.length} batch{filtered.length === 1 ? "" : "es"}
					</div>
					<div className="flex w-full items-center gap-4 sm:w-auto sm:justify-end">
						<div className="hidden items-center gap-2 lg:flex">
							<span className="text-sm text-muted-foreground">Rows</span>
							<Select
								value={`${table.state.pagination.pageSize}`}
								onValueChange={(value) => table.setPageSize(Number(value))}
							>
								<SelectTrigger size="sm" className="w-20 h-8">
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
						<div className="text-sm">
							Page {table.state.pagination.pageIndex + 1} of {table.getPageCount() || 1}
						</div>
						<div className="flex items-center gap-1">
							<Button
								variant="outline"
								className="size-7 p-0"
								onClick={() => table.previousPage()}
								disabled={!table.getCanPreviousPage()}
							>
								<span className="sr-only">Previous page</span>‹
							</Button>
							<Button
								variant="outline"
								className="size-7 p-0"
								onClick={() => table.nextPage()}
								disabled={!table.getCanNextPage()}
							>
								<span className="sr-only">Next page</span>›
							</Button>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
