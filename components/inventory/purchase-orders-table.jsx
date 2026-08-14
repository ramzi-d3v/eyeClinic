"use client";

import * as React from "react";
import {
	IconBarcode,
	IconBox,
	IconCash,
	IconChevronLeft,
	IconChevronRight,
	IconChevronsLeft,
	IconChevronsRight,
	IconCircleCheck,
	IconClock,
	IconDotsVertical,
	IconEdit,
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
	rowSelectionFeature,
	rowSortingFeature,
	tableFeatures,
	useTable,
} from "@tanstack/react-table";
import { toast } from "sonner";

import {
	usePurchaseOrders,
	orderTotal,
	isOverdue,
} from "@/lib/purchase-orders-store";
import { AddPurchaseOrderDialog } from "@/components/inventory/add-purchase-order-dialog";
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

const getStatusIcon = (status) => {
	switch (status) {
		case "Received":
			return <IconCircleCheck className="size-4 text-green-500" />;
		case "Partially received":
			return <IconBox className="size-4 text-orange-500" />;
		case "Ordered":
			return <IconTruck className="size-4 text-blue-500" />;
		case "Cancelled":
			return <IconX className="size-4 text-red-500" />;
		case "Draft":
		default:
			return <IconClock className="size-4 text-amber-500" />;
	}
};

const getStatusColor = (status) => {
	switch (status) {
		case "Received":
			return "bg-green-500/10 text-green-600 dark:text-green-400";
		case "Partially received":
			return "bg-orange-500/10 text-orange-600 dark:text-orange-400";
		case "Ordered":
			return "bg-blue-500/10 text-blue-600 dark:text-blue-400";
		case "Cancelled":
			return "bg-red-500/10 text-red-600 dark:text-red-400";
		case "Draft":
		default:
			return "bg-muted text-muted-foreground";
	}
};

// `orderDate`/`expectedDate` are plain "YYYY-MM-DD" strings from a date
// input, but `createdAt`/`updatedAt` come back from Firestore as Timestamp
// instances — this handles both.
const formatDate = (value) => {
	if (!value) return "N/A";
	if (typeof value === "string") return value.slice(0, 10);
	const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
	return Number.isNaN(date.getTime()) ? "N/A" : date.toISOString().slice(0, 10);
};

// `soldCount` only exists once something linked to this order has actually
// been marked sold (glasses inventory or medication stock) — before that
// it's simply absent, not zero, so this reads as "hasn't sold yet" rather
// than "sold zero units".
const soldLabel = (order) =>
	order.isSold ? `${order.soldCount || 0} / ${order.quantity ?? 0} sold` : "Not sold yet";

/**
 * PurchaseOrderViewerDialog
 * A minimal, read-only look at one order — no actions, no tabs.
 */
function PurchaseOrderViewerDialog({ order, open, onOpenChange }) {
	if (!order) return null;

	const total = orderTotal(order);
	const overdue = isOverdue(order);
	const statusTone =
		order.status === "Received"
			? "green"
			: order.status === "Ordered"
				? "blue"
				: order.status === "Partially received"
					? "amber"
					: order.status === "Cancelled"
						? "red"
						: "muted";

	return (
		<DetailSheet
			open={open}
			onOpenChange={onOpenChange}
			subtitle={`Order ${order.orderNumber}`}
			title={order.supplier}
			tags={[
				<DetailTag key="status" tone={statusTone}>
					{order.status}
				</DetailTag>,
				order.category && <DetailTag key="category">{order.category}</DetailTag>,
				overdue && (
					<DetailTag key="overdue" tone="red">
						Overdue
					</DetailTag>
				),
			].filter(Boolean)}
			aside={[
				<DetailStatCard
					key="total"
					icon={<IconCash className="size-3.5" />}
					label="Order total"
					value={formatMoney(total)}
				/>,
				<DetailStatCard
					key="unitCost"
					icon={<IconCash className="size-3.5" />}
					label="Unit cost"
					value={formatMoney(order.unitCost, { decimals: 2 })}
				/>,
			]}
		>
			<DetailSection title="Order">
				<DetailField label="Supplier" value={order.supplier || "—"} />
				<DetailField label="Category" value={order.category || "—"} />
				<DetailField label="Destination" value={order.storageLocation || "Not assigned"} />
				<DetailField label="Quantity" value={`${order.quantity ?? 0} ${order.unit || "units"}`} />
				<DetailField label="Sold" value={soldLabel(order)} />
			</DetailSection>

			<DetailSection title="Timeline">
				<DetailField label="Ordered" value={formatDate(order.orderDate)} />
				<DetailField label="Expected" value={formatDate(order.expectedDate)} />
				<DetailField label="Created" value={formatDate(order.createdAt)} />
				<DetailField label="Updated" value={formatDate(order.updatedAt)} />
			</DetailSection>

			{order.notes && (
				<DetailSection title="Notes">
					<DetailText value={order.notes} />
				</DetailSection>
			)}
		</DetailSheet>
	);
}

function buildColumns({ onView, onEdit, onUpdateStatus, onDelete }) {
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
		columnHelper.accessor("orderNumber", {
			header: "Order #",
			cell: ({ row }) => (
				<Button
					variant="link"
					className="h-auto p-0 font-mono text-left font-medium"
					onClick={() => onView(row.original)}
				>
					<IconBarcode className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
					{row.original.orderNumber}
				</Button>
			),
			enableHiding: false,
		}),
		columnHelper.accessor("supplier", {
			header: "Supplier",
			cell: ({ row }) => (
				<div className="flex flex-col">
					<span className="font-medium">{row.original.supplier}</span>
					{row.original.itemDescription && (
						<span className="truncate text-xs text-muted-foreground">
							{row.original.itemDescription}
						</span>
					)}
				</div>
			),
		}),
		columnHelper.display({
			id: "category",
			header: "Category",
			cell: ({ row }) => (
				<Badge variant="outline" className="px-1.5 text-muted-foreground">
					{row.original.category || "—"}
				</Badge>
			),
		}),
		columnHelper.display({
			id: "quantity",
			header: "Quantity",
			cell: ({ row }) => (
				<div className="flex items-center gap-1 text-sm whitespace-nowrap">
					<IconBox className="size-3.5 shrink-0 text-muted-foreground" />
					<span>{row.original.quantity ?? 0}</span>
					<span className="text-[11px] text-muted-foreground">{row.original.unit}</span>
				</div>
			),
		}),
		columnHelper.display({
			id: "total",
			header: () => <div className="w-full text-right">Total</div>,
			cell: ({ row }) => (
				<div className="text-right tabular-nums">{formatMoney(orderTotal(row.original))}</div>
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
			id: "expected",
			header: "Expected",
			cell: ({ row }) => {
				const overdue = isOverdue(row.original);
				return (
					<div className="flex flex-col gap-0.5">
						<span className="text-xs">{formatDate(row.original.expectedDate)}</span>
						{overdue && (
							<Badge className="w-fit bg-red-500/10 px-1.5 text-[10px] text-red-600 dark:text-red-400">
								Overdue
							</Badge>
						)}
					</div>
				);
			},
		}),
		columnHelper.display({
			id: "sold",
			header: "Sold",
			cell: ({ row }) => (
				<Badge
					variant="outline"
					className={cn(
						"px-1.5",
						row.original.isSold
							? "border-green-500/30 text-green-600 dark:text-green-400"
							: "text-muted-foreground"
					)}
				>
					{soldLabel(row.original)}
				</Badge>
			),
		}),
		columnHelper.display({
			id: "actions",
			header: () => <div className="text-right">Actions</div>,
			cell: ({ row }) => {
				const order = row.original;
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
							<DropdownMenuContent align="end" className="w-48">
								<DropdownMenuItem onClick={() => onView(order)}>View</DropdownMenuItem>
								<DropdownMenuItem onClick={() => onEdit(order)}>
									<IconEdit className="size-3.5" />
									Edit order
								</DropdownMenuItem>
								{order.status === "Draft" && (
									<DropdownMenuItem onClick={() => onUpdateStatus(order.id, "Ordered")}>
										Mark ordered
									</DropdownMenuItem>
								)}
								{order.status !== "Received" && order.status !== "Cancelled" && (
									<DropdownMenuItem onClick={() => onUpdateStatus(order.id, "Received")}>
										Mark received
									</DropdownMenuItem>
								)}
								{order.status !== "Cancelled" && order.status !== "Received" && (
									<DropdownMenuItem onClick={() => onUpdateStatus(order.id, "Cancelled")}>
										Cancel order
									</DropdownMenuItem>
								)}
								<DropdownMenuSeparator />
								<DropdownMenuItem variant="destructive" onClick={() => onDelete(order.id)}>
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

export function PurchaseOrdersTable() {
	const { orders, loading, updateOrder, removeOrder } = usePurchaseOrders();
	const [statusFilter, setStatusFilter] = React.useState("all");
	const [search, setSearch] = React.useState("");
	const [rowSelection, setRowSelection] = React.useState({});
	const [columnVisibility, setColumnVisibility] = React.useState({});
	const [columnFilters, setColumnFilters] = React.useState([]);
	const [sorting, setSorting] = React.useState([]);
	const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });
	const [viewingOrder, setViewingOrder] = React.useState(null);
	const [viewOpen, setViewOpen] = React.useState(false);
	const [editingOrder, setEditingOrder] = React.useState(null);
	const [editOpen, setEditOpen] = React.useState(false);

	const handleDelete = React.useCallback(
		async (id) => {
			const { didSucceed } = await removeOrder(id);
			if (didSucceed) {
				toast.info("Purchase order deleted");
			} else {
				toast.error("Couldn't delete that order — try again.");
			}
		},
		[removeOrder]
	);

	const handleUpdateStatus = React.useCallback(
		async (id, status) => {
			const { didSucceed } = await updateOrder(id, { status });
			if (didSucceed) {
				toast.success(`Order marked ${status.toLowerCase()}`);
			} else {
				toast.error("Couldn't update that order — try again.");
			}
		},
		[updateOrder]
	);

	const columns = React.useMemo(
		() =>
			buildColumns({
				onView: (order) => {
					setViewingOrder(order);
					setViewOpen(true);
				},
				onEdit: (order) => {
					setEditingOrder(order);
					setEditOpen(true);
				},
				onUpdateStatus: handleUpdateStatus,
				onDelete: handleDelete,
			}),
		[handleUpdateStatus, handleDelete]
	);

	const filtered = React.useMemo(() => {
		const needle = search.trim().toLowerCase();
		return orders.filter((o) => {
			if (statusFilter === "overdue" ? !isOverdue(o) : statusFilter !== "all" && o.status !== statusFilter)
				return false;
			if (needle) {
				const haystack = [o.orderNumber, o.supplier, o.itemDescription, o.category]
					.filter(Boolean)
					.join(" ")
					.toLowerCase();
				if (!haystack.includes(needle)) return false;
			}
			return true;
		});
	}, [orders, statusFilter, search]);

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
			<div className="flex flex-wrap items-center justify-between gap-2">
				<div className="flex flex-wrap items-center gap-2">
					<InputGroup className="w-full sm:w-64">
						<InputGroupAddon align="inline-start">
							<IconSearch className="size-4 text-muted-foreground" />
						</InputGroupAddon>
						<InputGroupInput
							placeholder="Search order, supplier, item…"
							value={search}
							onChange={(e) => setSearch(e.target.value)}
							aria-label="Search purchase orders"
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
							<SelectItem value="all">All orders</SelectItem>
							<SelectItem value="Draft">Draft</SelectItem>
							<SelectItem value="Ordered">Ordered</SelectItem>
							<SelectItem value="Partially received">Partially received</SelectItem>
							<SelectItem value="Received">Received</SelectItem>
							<SelectItem value="Cancelled">Cancelled</SelectItem>
							<SelectItem value="overdue">Overdue</SelectItem>
						</SelectContent>
					</Select>
				</div>
				<AddPurchaseOrderDialog />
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
											? "Loading purchase orders…"
											: "No purchase orders yet — create one to get started."}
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
						<Label htmlFor="po-rows-per-page" className="text-sm font-medium">
							Rows
						</Label>
						<Select
							value={`${table.state.pagination.pageSize}`}
							onValueChange={(value) => table.setPageSize(Number(value))}
						>
							<SelectTrigger size="sm" className="w-20" id="po-rows-per-page">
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

			<PurchaseOrderViewerDialog
				order={viewingOrder}
				open={viewOpen}
				onOpenChange={setViewOpen}
			/>

			{/* Controlled from the row's Actions menu — no visible trigger here.
			    Keyed by order id so switching which order is being edited forces
			    a remount — otherwise the form's uncontrolled defaultValue fields
			    would keep showing whichever order was open first. */}
			<AddPurchaseOrderDialog
				key={editingOrder?.id || "none"}
				order={editingOrder}
				trigger={null}
				open={editOpen}
				onOpenChange={setEditOpen}
			/>
		</div>
	);
}
