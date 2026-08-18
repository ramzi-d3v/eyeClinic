"use client";

import * as React from "react";
import {
	IconAdjustmentsHorizontal,
	IconAlertTriangle,
	IconBarcode,
	IconBuildingStore,
	IconChevronLeft,
	IconChevronRight,
	IconChevronsLeft,
	IconChevronsRight,
	IconCircleCheck,
	IconClock,
	IconDotsVertical,
	IconDownload,
	IconEye,
	IconFilter,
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

import { DEFECT_STAGES, useDefects } from "@/lib/defects-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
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
	DetailField,
	DetailSection,
	DetailSheet,
	DetailStatCard,
	DetailTag,
	DetailText,
} from "@/components/inventory/detail-sheet";
import { cn } from "@/lib/utils";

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

const getStatusIcon = (status) => {
	switch (status) {
		case "Resolved":
			return <IconCircleCheck className="size-4 text-green-500" />;
		case "Reviewed":
			return <IconEye className="size-4 text-blue-500" />;
		case "Open":
		default:
			return <IconClock className="size-4 text-amber-500" />;
	}
};

const getStatusColor = (status) => {
	switch (status) {
		case "Resolved":
			return "bg-green-500/10 text-green-600 dark:text-green-400";
		case "Reviewed":
			return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
		case "Open":
		default:
			return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
	}
};

// `reportedAt` comes back from Firestore as a Timestamp instance, not a
// string or plain Date.
const formatDate = (value) => {
	if (!value) return "N/A";
	if (typeof value === "string") return value.slice(0, 10);
	const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
	return Number.isNaN(date.getTime()) ? "N/A" : date.toISOString().slice(0, 10);
};

/**
 * DefectViewerDialog
 * A minimal, read-only look at one defect report — no actions, no tabs.
 */
function DefectViewerDialog({ defect, open, onOpenChange }) {
	if (!defect) return null;

	const statusTone =
		defect.status === "Resolved" ? "green" : defect.status === "Reviewed" ? "blue" : "amber";

	return (
		<DetailSheet
			open={open}
			onOpenChange={onOpenChange}
			subtitle={defect.batchNumber ? `Batch ${defect.batchNumber}` : "Defect report"}
			title={defect.itemModel}
			tags={[
				<DetailTag key="status" tone={statusTone}>
					{defect.status}
				</DetailTag>,
				defect.category && <DetailTag key="category">{defect.category}</DetailTag>,
			].filter(Boolean)}
			aside={[
				<DetailStatCard
					key="units"
					icon={<IconAlertTriangle className="size-3.5" />}
					label="Units affected"
					value={defect.quantity ?? 0}
				/>,
			]}
		>
			<DetailSection title="Report">
				<DetailField label="Item" value={defect.itemModel} />
				<DetailField label="Brand" value={defect.brand || "—"} />
				<DetailField label="Category" value={defect.category || "—"} />
				<DetailField label="Batch" value={defect.batchNumber || "—"} />
				<DetailField label="Status" value={defect.status} />
				<DetailField label="Reported" value={formatDate(defect.reportedAt)} />
			</DetailSection>

			<DetailSection title="Reason">
				<DetailText value={defect.reason || "Unspecified defect"} />
			</DetailSection>
		</DetailSheet>
	);
}

function buildColumns({ onView, onUpdateStatus, onDelete }) {
	return columnHelper.columns([
		columnHelper.display({
			id: "select",
			header: ({ table }) => (
				<div className="flex items-center justify-center">
					<Checkbox
						checked={
							table.getIsAllPageRowsSelected() ||
							(table.getIsSomePageRowsSelected() && "indeterminate")
						}
						onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
						aria-label="Select all"
					/>
				</div>
			),
			cell: ({ row }) => (
				<div className="flex items-center justify-center">
					<Checkbox
						checked={row.getIsSelected()}
						onCheckedChange={(value) => row.toggleSelected(!!value)}
						aria-label="Select row"
					/>
				</div>
			),
			enableSorting: false,
			enableHiding: false,
		}),
		columnHelper.accessor("itemModel", {
			header: "Item",
			cell: ({ row }) => (
				<Button
					variant="link"
					className="h-auto p-0 text-left font-medium"
					onClick={() => onView(row.original)}
				>
					<IconBarcode className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
					<span className="flex flex-col items-start">
						<span className="truncate">{row.original.itemModel}</span>
					</span>
				</Button>
			),
			enableHiding: false,
		}),
		columnHelper.accessor("brand", {
			header: "Brand",
			cell: ({ row }) => <span className="text-muted-foreground">{row.original.brand || "—"}</span>,
		}),
		columnHelper.display({
			id: "batch",
			header: "Batch",
			cell: ({ row }) => (
				<div className="flex items-center gap-1 text-muted-foreground">
					<IconBuildingStore className="hidden size-3.5 shrink-0 sm:inline" />
					<span className="truncate">{row.original.batchNumber || "Not linked"}</span>
				</div>
			),
		}),
		columnHelper.accessor("quantity", {
			header: () => <div className="w-full text-right">Quantity</div>,
			cell: ({ row }) => (
				<div className="flex items-center justify-end gap-1 tabular-nums">
					<Badge variant="outline" className="border-red-500/30 px-1.5 text-red-600 dark:text-red-400">
						{row.original.quantity ?? 0}
					</Badge>
				</div>
			),
		}),
		columnHelper.display({
			id: "status",
			header: "Status",
			cell: ({ row }) => (
				<Badge className={cn("gap-1 px-1.5 text-[11px]", getStatusColor(row.original.status))}>
					{getStatusIcon(row.original.status)}
					{row.original.status}
				</Badge>
			),
		}),
		columnHelper.display({
			id: "reported",
			header: "Reported",
			cell: ({ row }) => (
				<span className="text-muted-foreground">{formatDate(row.original.reportedAt)}</span>
			),
		}),
		columnHelper.display({
			id: "actions",
			header: () => <div className="text-right">Actions</div>,
			cell: ({ row }) => {
				const defect = row.original;
				return (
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
								<DropdownMenuItem onClick={() => onView(defect)}>View</DropdownMenuItem>
								{defect.status !== "Reviewed" && defect.status !== "Resolved" && (
									<DropdownMenuItem onClick={() => onUpdateStatus(defect.id, "Reviewed")}>
										Mark reviewed
									</DropdownMenuItem>
								)}
								{defect.status !== "Resolved" && (
									<DropdownMenuItem onClick={() => onUpdateStatus(defect.id, "Resolved")}>
										Mark resolved
									</DropdownMenuItem>
								)}
								<DropdownMenuSeparator />
								<DropdownMenuItem variant="destructive" onClick={() => onDelete(defect.id)}>
									<IconTrash className="size-3.5" />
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

const DEFAULT_FILTERS = { search: "", category: "all", status: "all" };

export function DefectsTable() {
	const { defects, loading, updateDefect, removeDefect } = useDefects();
	const [filters, setFilters] = React.useState(DEFAULT_FILTERS);
	const [showAdvanced, setShowAdvanced] = React.useState(false);
	const [rowSelection, setRowSelection] = React.useState({});
	const [columnVisibility, setColumnVisibility] = React.useState({});
	const [columnFilters, setColumnFilters] = React.useState([]);
	const [sorting, setSorting] = React.useState([]);
	const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });
	const [viewingDefect, setViewingDefect] = React.useState(null);
	const [viewOpen, setViewOpen] = React.useState(false);

	const setFilter = React.useCallback((key, value) => {
		setFilters((f) => ({ ...f, [key]: value }));
		setPagination((p) => ({ ...p, pageIndex: 0 }));
	}, []);

	const handleDelete = React.useCallback(
		async (id) => {
			const { didSucceed } = await removeDefect(id);
			if (didSucceed) {
				toast.info("Defect report deleted");
			} else {
				toast.error("Couldn't delete that report — try again.");
			}
		},
		[removeDefect]
	);

	const handleUpdateStatus = React.useCallback(
		async (id, status) => {
			const { didSucceed } = await updateDefect(id, { status });
			if (didSucceed) {
				toast.success(`Report marked ${status.toLowerCase()}`);
			} else {
				toast.error("Couldn't update that report — try again.");
			}
		},
		[updateDefect]
	);

	const columns = React.useMemo(
		() =>
			buildColumns({
				onView: (defect) => {
					setViewingDefect(defect);
					setViewOpen(true);
				},
				onUpdateStatus: handleUpdateStatus,
				onDelete: handleDelete,
			}),
		[handleUpdateStatus, handleDelete]
	);

	// The real categories reported against, not a fixed guess.
	const categoryOptions = React.useMemo(
		() => [...new Set(defects.map((d) => d.category).filter(Boolean))].sort(),
		[defects]
	);

	// Everything except status — the status pills show how many rows each one
	// *would* return, so their counts have to be computed against a set the
	// status filter hasn't already narrowed.
	const baseFiltered = React.useMemo(() => {
		const needle = filters.search.trim().toLowerCase();
		return defects.filter((d) => {
			if (needle) {
				const haystack = [d.itemModel, d.brand, d.batchNumber, d.reason]
					.filter(Boolean)
					.join(" ")
					.toLowerCase();
				if (!haystack.includes(needle)) return false;
			}
			if (filters.category !== "all" && d.category !== filters.category) return false;
			return true;
		});
	}, [defects, filters]);

	const statusCounts = React.useMemo(() => {
		const counts = { all: baseFiltered.length, Open: 0, Reviewed: 0, Resolved: 0 };
		for (const d of baseFiltered) counts[d.status] = (counts[d.status] || 0) + 1;
		return counts;
	}, [baseFiltered]);

	const filtered = React.useMemo(
		() => (filters.status === "all" ? baseFiltered : baseFiltered.filter((d) => d.status === filters.status)),
		[baseFiltered, filters.status]
	);

	// One chip per applied filter, individually dismissable — status is left
	// out since the pills already show that inline.
	const activeChips = React.useMemo(() => {
		const chips = [];
		if (filters.search)
			chips.push({ key: "search", label: `"${filters.search}"`, reset: "", icon: IconSearch });
		if (filters.category !== "all")
			chips.push({ key: "category", label: filters.category, reset: "all", icon: IconFilter });
		return chips;
	}, [filters]);

	// Exports exactly what's on screen — every active filter applies.
	const handleExport = React.useCallback(() => {
		const headers = ["Item", "Brand", "Category", "Batch", "Quantity", "Status", "Reported", "Reason"];
		const rows = filtered.map((d) => [
			d.itemModel,
			d.brand ?? "",
			d.category ?? "",
			d.batchNumber ?? "",
			d.quantity ?? 0,
			d.status,
			formatDate(d.reportedAt),
			d.reason ?? "",
		]);
		const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
		const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");

		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `defects-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);

		toast.success(`Exported ${rows.length} report${rows.length === 1 ? "" : "s"}`);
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

	return (
		<div className="flex w-full flex-col gap-4">
			<div className="flex flex-col gap-3">
				<div className="flex flex-wrap items-center gap-2">
					{/* Counts come from everything-except-status, so each pill shows
					    how many rows clicking it would actually return. */}
					<button
						type="button"
						onClick={() => setFilter("status", "all")}
						className={cn(
							"flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
							filters.status === "all"
								? "border-foreground/20 bg-muted text-foreground"
								: "text-muted-foreground hover:bg-muted/50"
						)}
					>
						All
						<span className="rounded bg-muted-foreground/15 px-1.5 py-0.5 text-xs tabular-nums">
							{statusCounts.all}
						</span>
					</button>
					{DEFECT_STAGES.map((stage) => (
						<button
							key={stage}
							type="button"
							onClick={() => setFilter("status", stage)}
							className={cn(
								"flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
								filters.status === stage
									? "border-foreground/20 bg-muted text-foreground"
									: "text-muted-foreground hover:bg-muted/50"
							)}
						>
							{stage}
							<span className="rounded bg-muted-foreground/15 px-1.5 py-0.5 text-xs tabular-nums">
								{statusCounts[stage]}
							</span>
						</button>
					))}

					<div className="ml-auto flex items-center gap-2">
						<Button
							variant="outline"
							size="sm"
							className="h-9"
							onClick={handleExport}
							disabled={filtered.length === 0}
						>
							<IconDownload className="size-3.5" />
							Export
						</Button>
						<Button
							variant={showAdvanced ? "secondary" : "outline"}
							size="sm"
							className="h-9"
							onClick={() => setShowAdvanced((v) => !v)}
						>
							<IconAdjustmentsHorizontal className="size-3.5" />
							Filter
						</Button>
					</div>
				</div>

				{showAdvanced && (
					<div className="flex flex-wrap items-end gap-4 rounded-lg border bg-muted/20 p-3">
						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Search</Label>
							<div className="relative">
								<IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
								<Input
									placeholder="Item, batch, reason…"
									className="h-8 w-56 pl-8"
									value={filters.search}
									onChange={(e) => setFilter("search", e.target.value)}
									aria-label="Search defects"
								/>
							</div>
						</div>

						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Category</Label>
							<Select value={filters.category} onValueChange={(v) => setFilter("category", v)}>
								<SelectTrigger className="h-8 w-40" aria-label="Category">
									<SelectValue placeholder="Category" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All categories</SelectItem>
									{categoryOptions.map((c) => (
										<SelectItem key={c} value={c}>
											{c}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>
				)}

				<div className="flex flex-wrap items-center gap-2">
					<span className="text-sm text-muted-foreground">
						{filtered.length} of {defects.length} report{defects.length === 1 ? "" : "s"}
					</span>
					{activeChips.map((chip) => {
						const ChipIcon = chip.icon;
						return (
							<Badge
								key={chip.key}
								variant="secondary"
								className="h-6 gap-1 bg-background/80 pr-1 pl-2 backdrop-blur-sm"
							>
								{ChipIcon && <ChipIcon className="size-3" />}
								{chip.label}
								<button
									type="button"
									className="rounded-full p-0.5 hover:bg-foreground/10 hover:text-destructive"
									onClick={() => setFilter(chip.key, chip.reset)}
								>
									<IconX className="size-3" />
									<span className="sr-only">Remove filter</span>
								</button>
							</Badge>
						);
					})}
					{activeChips.length > 0 && (
						<Button
							variant="ghost"
							size="sm"
							className="h-6 px-2 text-xs"
							onClick={() => {
								setFilters(DEFAULT_FILTERS);
								setPagination((p) => ({ ...p, pageIndex: 0 }));
							}}
						>
							Clear all
						</Button>
					)}
				</div>
			</div>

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
									<TableCell colSpan={columns.length} className="h-24 text-center text-sm text-muted-foreground">
										{loading
											? "Loading defect reports…"
											: "No defects logged. Report one from the inventory table."}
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
						<Label htmlFor="defects-rows-per-page" className="text-sm font-medium">
							Rows
						</Label>
						<Select
							value={`${table.state.pagination.pageSize}`}
							onValueChange={(value) => table.setPageSize(Number(value))}
						>
							<SelectTrigger size="sm" className="w-20" id="defects-rows-per-page">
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

			<DefectViewerDialog
				defect={viewingDefect}
				open={viewOpen}
				onOpenChange={setViewOpen}
			/>
		</div>
	);
}
