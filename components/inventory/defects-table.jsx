"use client";

import * as React from "react";
import {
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
	IconEye,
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

import { useDefects } from "@/lib/defects-store";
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
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "@/components/ui/input-group";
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
			subtitle={defect.itemSku ? `SKU ${defect.itemSku}` : "Defect report"}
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
						{row.original.itemSku && (
							<span className="text-xs font-normal text-muted-foreground">{row.original.itemSku}</span>
						)}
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

export function DefectsTable() {
	const { defects, loading, updateDefect, removeDefect } = useDefects();
	const [statusFilter, setStatusFilter] = React.useState("all");
	const [search, setSearch] = React.useState("");
	const [rowSelection, setRowSelection] = React.useState({});
	const [columnVisibility, setColumnVisibility] = React.useState({});
	const [columnFilters, setColumnFilters] = React.useState([]);
	const [sorting, setSorting] = React.useState([]);
	const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });
	const [viewingDefect, setViewingDefect] = React.useState(null);
	const [viewOpen, setViewOpen] = React.useState(false);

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

	const filtered = React.useMemo(() => {
		const needle = search.trim().toLowerCase();
		return defects.filter((d) => {
			if (statusFilter !== "all" && d.status !== statusFilter) return false;
			if (needle) {
				const haystack = [d.itemModel, d.itemSku, d.brand, d.batchNumber, d.reason]
					.filter(Boolean)
					.join(" ")
					.toLowerCase();
				if (!haystack.includes(needle)) return false;
			}
			return true;
		});
	}, [defects, statusFilter, search]);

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
			<div className="flex flex-wrap items-center gap-2">
				<InputGroup className="w-full sm:w-64">
					<InputGroupAddon align="inline-start">
						<IconSearch className="size-4 text-muted-foreground" />
					</InputGroupAddon>
					<InputGroupInput
						placeholder="Search item, batch, reason…"
						value={search}
						onChange={(e) => setSearch(e.target.value)}
						aria-label="Search defects"
					/>
					{search && (
						<InputGroupAddon align="inline-end">
							<InputGroupButton type="button" size="icon-xs" onClick={() => setSearch("")}>
								<IconX className="size-3.5" />
								<span className="sr-only">Clear search</span>
							</InputGroupButton>
						</InputGroupAddon>
					)}
				</InputGroup>
				<Select value={statusFilter} onValueChange={setStatusFilter}>
					<SelectTrigger className="w-fit" size="sm">
						<SelectValue placeholder="Filter by status" />
					</SelectTrigger>
					<SelectContent>
						<SelectItem value="all">All reports</SelectItem>
						<SelectItem value="Open">Open</SelectItem>
						<SelectItem value="Reviewed">Reviewed</SelectItem>
						<SelectItem value="Resolved">Resolved</SelectItem>
					</SelectContent>
				</Select>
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
