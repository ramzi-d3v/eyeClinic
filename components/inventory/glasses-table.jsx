"use client";

import * as React from "react";
import {
	closestCenter,
	DndContext,
	KeyboardSensor,
	MouseSensor,
	TouchSensor,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import {
	arrayMove,
	SortableContext,
	useSortable,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
	IconAdjustmentsHorizontal,
	IconAlertTriangle,
	IconArrowsSort,
	IconBarcode,
	IconBuildingStore,
	IconCalendar,
	IconCircleCheck,
	IconCurrencyDollar,
	IconChevronLeft,
	IconChevronRight,
	IconChevronsLeft,
	IconChevronsRight,
	IconDotsVertical,
	IconDownload,
	IconEye,
	IconFilter,
	IconGripVertical,
	IconPackage,
	IconRuler,
	IconSearch,
	IconShoppingCart,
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

import { useInventory, getStockStatus } from "@/lib/inventory-store";
import { useInputs } from "@/lib/inputLib";
import { useDefects } from "@/lib/defects-store";
import { usePurchaseOrders } from "@/lib/purchase-orders-store";
import { useSales } from "@/lib/sales-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Textarea } from "@/components/ui/textarea";
import {
	DetailField,
	DetailSection,
	DetailSheet,
	DetailStatCard,
	DetailTag,
	DetailText,
} from "@/components/inventory/detail-sheet";
import { cn, formatMoney } from "@/lib/utils";
import { AddItemDialog } from "@/components/inventory/add-item-dialog";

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

const SORT_OPTIONS = [
	{ value: "model-asc", label: "Model (A–Z)", sort: [{ id: "model", desc: false }] },
	{ value: "model-desc", label: "Model (Z–A)", sort: [{ id: "model", desc: true }] },
	{ value: "stock-desc", label: "Stock (high → low)", sort: [{ id: "stock", desc: true }] },
	{ value: "stock-asc", label: "Stock (low → high)", sort: [{ id: "stock", desc: false }] },
	{ value: "price-desc", label: "Price (high → low)", sort: [{ id: "price", desc: true }] },
	{ value: "price-asc", label: "Price (low → high)", sort: [{ id: "price", desc: false }] },
];

const STATUS_OPTIONS = [
	{ value: "In stock", label: "In stock" },
	{ value: "Low stock", label: "Low stock" },
	{ value: "Out of stock", label: "Out of stock" },
];

const DATE_RANGE_OPTIONS = [
	{ value: "7d", label: "Last 7 days", days: 7 },
	{ value: "30d", label: "Last 30 days", days: 30 },
	{ value: "3m", label: "Last 3 months", days: 90 },
	{ value: "all", label: "All time", days: null },
];

const DEFAULT_FILTERS = {
	search: "",
	// `category` here is the fixed item Type (Sunglasses/Frame/Spectacles —
	// see the "Type" filter below); `productCategory` is the real,
	// admin-managed category from Input Manager. Keeping them as separate
	// filter keys is what keeps the two from being read as the same thing.
	category: "all",
	productCategory: "all",
	status: "all",
	brand: "all",
	batch: "all",
	dateRange: "all",
	minPrice: "",
	maxPrice: "",
	minStock: "",
	maxStock: "",
};

// `createdAt` is an ISO string on locally-created items but a Firestore
// Timestamp on anything that round-tripped through the database.
function toMillis(value) {
	if (!value) return null;
	if (typeof value.toMillis === "function") return value.toMillis();
	const d = new Date(value);
	return Number.isNaN(d.getTime()) ? null : d.getTime();
}

/** Inclusive day-bounded window for the selected preset, or null for "all time". */
function rangeFor(preset) {
	const opt = DATE_RANGE_OPTIONS.find((o) => o.value === preset);
	if (!opt?.days) return null;
	const end = new Date();
	end.setHours(23, 59, 59, 999);
	const start = new Date();
	start.setDate(start.getDate() - (opt.days - 1));
	start.setHours(0, 0, 0, 0);
	return { start, end };
}

const shortDate = (d) => d.toLocaleDateString(undefined, { day: "numeric", month: "short" });

const getStatusIcon = (status) => {
	switch (status) {
		case "In stock":
			return <IconCircleCheck className="size-4 text-green-500" />;
		case "Low stock":
			return <IconAlertTriangle className="size-4 text-amber-500" />;
		case "Out of stock":
			return <IconX className="size-4 text-red-500" />;
		default:
			return null;
	}
};

const getStatusColor = (status) => {
	switch (status) {
		case "In stock":
			return "bg-green-500/10 text-green-600 dark:text-green-400";
		case "Low stock":
			return "bg-amber-500/10 text-amber-600 dark:text-amber-400";
		case "Out of stock":
			return "bg-red-500/10 text-red-600 dark:text-red-400";
		default:
			return "bg-muted text-muted-foreground";
	}
};

const formatDate = (value) => {
	if (!value) return "N/A";
	return typeof value === "string" ? value.slice(0, 10) : "N/A";
};

// Same batch, same category, same everything (material, color, mm, coating,
// supplier, pricing) — it's the same product restocked, not a new one. Group
// key deliberately excludes id/stock/sold/notes so repeat entries land
// in one row with their units summed instead of listing a row per add.
function groupKey(item) {
	return [
		item.batchId || "",
		item.category,
		item.model,
		item.brand,
		item.gender,
		item.frameMaterial,
		item.frameColor,
		item.rimType,
		item.lensWidth,
		item.bridgeWidth,
		item.templeLength,
		item.coating,
		item.supplier,
		item.price,
		item.costPrice,
	].join("|");
}

function groupItems(items) {
	const map = new Map();
	for (const item of items) {
		const key = groupKey(item);
		const existing = map.get(key);
		if (!existing) {
			map.set(key, {
				...item,
				id: key,
				memberIds: [item.id],
				stock: Number(item.stock) || 0,
				sold: Number(item.sold) || 0,
			});
		} else {
			existing.memberIds.push(item.id);
			existing.stock += Number(item.stock) || 0;
			existing.sold += Number(item.sold) || 0;
		}
	}
	return [...map.values()];
}

// A merged row is backed by several store entries. Spending `qty` against it
// walks those entries in order, taking whatever stock each still has, so the
// per-entry records underneath the merged view stay accurate.
function spendAcrossGroup(group, items, qty, apply) {
	let remaining = qty;
	for (const id of group.memberIds) {
		if (remaining <= 0) break;
		const live = items.find((i) => i.id === id);
		const available = Number(live?.stock) || 0;
		if (available <= 0) continue;
		const take = Math.min(available, remaining);
		apply(id, take);
		remaining -= take;
	}
	return qty - remaining;
}

function DragHandle({ id }) {
	const { attributes, listeners } = useSortable({ id });

	return (
		<Button
			{...attributes}
			{...listeners}
			variant="ghost"
			size="icon"
			className="size-7 cursor-grab text-muted-foreground hover:bg-transparent active:cursor-grabbing"
		>
			<IconGripVertical className="size-3.5" />
			<span className="sr-only">Drag to reorder</span>
		</Button>
	);
}

function DraggableRow({ row }) {
	const { transform, transition, setNodeRef, isDragging } = useSortable({
		id: row.original.id,
	});

	return (
		<TableRow
			data-state={row.getIsSelected() && "selected"}
			data-dragging={isDragging}
			ref={setNodeRef}
			className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
			style={{ transform: CSS.Transform.toString(transform), transition }}
		>
			{row.getVisibleCells().map((cell) => (
				<TableCell key={cell.id} className="py-2.5 text-sm">
					<FlexRender cell={cell} />
				</TableCell>
			))}
		</TableRow>
	);
}

/**
 * GlassViewerDialog
 * Read-only detail view — specs, stock and pricing at a glance. Inventory is
 * managed through batches now, so this is intentionally look-only: no edit,
 * no delete, just the numbers that matter for selling or flagging a defect.
 */
function GlassViewerDialog({ item, open, onOpenChange }) {
	const { batches } = useInventory();

	if (!item) return null;

	const status = getStockStatus(item);
	const batch = batches.find((b) => b.id === item.batchId);
	const stock = Number(item.stock) || 0;
	const price = Number(item.price) || 0;
	const costPrice = Number(item.costPrice) || 0;
	const totalValue = stock * price;
	const margin = price - costPrice;
	const marginPct = price > 0 ? Math.round((margin / price) * 100) : 0;
	const entryCount = item.memberIds?.length || 1;

	const statusTone =
		status === "In stock" ? "green" : status === "Low stock" ? "amber" : "red";

	return (
		<DetailSheet
			open={open}
			onOpenChange={onOpenChange}
			subtitle={entryCount > 1 ? `${entryCount} entries` : "Product"}
			title={item.model}
			tags={[
				<DetailTag key="status" tone={statusTone}>
					{status}
				</DetailTag>,
				<DetailTag key="category">{item.category}</DetailTag>,
			]}
			aside={[
				<DetailStatCard
					key="value"
					icon={<IconCurrencyDollar className="size-3.5" />}
					label="Stock value"
					value={formatMoney(totalValue)}
				/>,
				<DetailStatCard
					key="margin"
					icon={<IconCurrencyDollar className="size-3.5" />}
					label="Margin"
					value={formatMoney(margin, { decimals: 2 })}
					caption={`${marginPct}% of selling price`}
				/>,
			]}
		>
			<DetailSection title="Product">
				<DetailField label="Category" value={item.productCategory || "Uncategorized"} />
				<DetailField label="Brand" value={item.brand || "—"} />
				<DetailField label="Supplier" value={item.supplier || "—"} />
				<DetailField label="Stock" value={`${stock} units`} />
				<DetailField label="Sold to date" value={item.sold || 0} />
				<DetailField label="Batch" value={batch ? batch.batchNumber : "Not linked"} />
				<DetailField label="Added" value={formatDate(item.createdAt)} />
			</DetailSection>

			<DetailSection title="Pricing">
				<DetailField label="Selling price" value={formatMoney(price, { decimals: 2 })} />
				<DetailField label="Cost price" value={formatMoney(costPrice, { decimals: 2 })} />
			</DetailSection>

			{item.notes && (
				<DetailSection title="Notes">
					<DetailText value={item.notes} />
				</DetailSection>
			)}
		</DetailSheet>
	);
}

/**
 * MarkSoldDialog
 * Sells a chosen number of units rather than assuming one, and previews the
 * line total so the number rung up matches what leaves the shelf.
 */
function MarkSoldDialog({ group, open, onOpenChange }) {
	const { items, batches, markSold, drawDownBatch } = useInventory();
	const { markSoldUnits } = usePurchaseOrders();
	const { addSale } = useSales();
	const [qty, setQty] = React.useState(1);

	if (!group) return null;

	// Closing resets the counter, and the parent keys this component by row,
	// so every open starts at a single unit without an effect.
	function handleOpenChange(next) {
		if (!next) setQty(1);
		onOpenChange(next);
	}

	const max = group.stock;
	const safeQty = Math.max(1, Math.min(Number(qty) || 1, max));
	const lineTotal = safeQty * (Number(group.price) || 0);

	async function handleSubmit(e) {
		e.preventDefault();

		// Plan the spend first, then write — the batch draw-down below needs
		// the total for the whole sale, not one write per entry.
		const plan = [];
		const sold = spendAcrossGroup(group, items, safeQty, (id, take) => {
			plan.push({ id, take });
		});

		await Promise.all(
			plan.map(async ({ id, take }) => {
				await markSold(id, take);
				// Each underlying entry can trace back to a different purchase
				// order, so the credit goes against whichever order that specific
				// item was linked to, not the group as a whole.
				const item = items.find((i) => i.id === id);
				if (item?.purchaseOrderId) await markSoldUnits(item.purchaseOrderId, take);
			})
		);

		// One write for the batch, carrying the sale total, so the batch
		// record in Firestore shows how many units are actually left.
		await drawDownBatch(group.batchId, { sold });

		// The sale itself, logged as its own record for the Purchased page.
		const batch = batches.find((b) => b.id === group.batchId);
		await addSale({
			itemName: group.model,
			brand: group.brand || "",
			// `category` here is the fixed Sunglasses/Frame/Spectacles type —
			// it's what splits the Sales page into Items vs Medication.
			// `productCategory` is the batch's real, dynamic category, kept
			// as its own field so the two never collapse into one value.
			category: group.category,
			productCategory: group.productCategory || "",
			quantity: sold,
			unit: batch?.unit || "Pieces",
			unitPrice: Number(group.price) || 0,
			batchId: group.batchId || null,
			batchNumber: batch?.batchNumber || "",
		});

		toast.success(`${sold} × ${group.model} marked sold`);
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
						Records the sale and removes these units from stock for {group.model}.
					</DialogDescription>
				</DialogHeader>
				<form id={`sold-form-${group.id}`} onSubmit={handleSubmit} className="flex flex-col gap-4">
					<div className="flex flex-col gap-3">
						<Label htmlFor={`sold-qty-${group.id}`}>Quantity sold</Label>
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
								id={`sold-qty-${group.id}`}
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
						<p className="text-xs text-muted-foreground">{max} in stock</p>
					</div>

					<div className="flex items-center justify-between rounded-lg bg-muted/40 px-3 py-2 text-sm">
						<span className="text-muted-foreground">
							{safeQty} × {formatMoney(group.price, { decimals: 2 })}
						</span>
						<span className="font-semibold">{formatMoney(lineTotal, { decimals: 2 })}</span>
					</div>
				</form>
				<DialogFooter>
					<DialogClose render={<Button variant="outline">Cancel</Button>} />
					<Button type="submit" form={`sold-form-${group.id}`}>
						<IconShoppingCart className="mr-2 size-3.5" />
						Mark {safeQty} sold
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

/**
 * ReportDefectDialog
 * Logs a defect against a real quantity + reason instead of just flipping a
 * status flag.
 */
function ReportDefectDialog({ group, open, onOpenChange }) {
	const { items, batches, markDefective, drawDownBatch } = useInventory();
	const { addDefect } = useDefects();
	const [submitting, setSubmitting] = React.useState(false);
	if (!group) return null;

	async function handleSubmit(e) {
		e.preventDefault();
		const form = e.currentTarget;
		const data = new FormData(form);
		const requested = Math.max(1, Math.min(Number(data.get("quantity")) || 1, group.stock));
		const reason = data.get("reason") || "Unspecified defect";

		setSubmitting(true);
		// Members of a group all share one batchId (it's part of the group
		// key), so one Firestore record covers the whole submission even
		// though stock is drawn down across several underlying entries.
		const plan = [];
		const logged = spendAcrossGroup(group, items, requested, (id, take) => {
			plan.push({ id, take });
		});
		await Promise.all(plan.map(({ id, take }) => markDefective(id, take)));
		// One write for the batch, carrying the defect total, so the batch
		// record in Firestore shows how many units are actually left.
		await drawDownBatch(group.batchId, { defective: logged });

		const batch = batches.find((b) => b.id === group.batchId);

		const { didSucceed } = await addDefect({
			itemId: group.memberIds[0],
			itemModel: group.model,
			brand: group.brand,
			category: group.category,
			batchId: group.batchId || null,
			batchNumber: batch ? batch.batchNumber : "",
			quantity: logged,
			reason,
		});
		setSubmitting(false);

		if (!didSucceed) {
			toast.error("Stock was updated, but the defect report failed to save — try logging it again.");
			onOpenChange(false);
			return;
		}

		toast.warning(`${logged} × ${group.model} logged as defective`);
		onOpenChange(false);
		form.reset();
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-sm">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<IconAlertTriangle className="size-5 text-primary" />
						Report defect
					</DialogTitle>
					<DialogDescription>
						Removes the faulty units from sellable stock for {group.model}.
					</DialogDescription>
				</DialogHeader>
				<form id={`defect-form-${group.id}`} onSubmit={handleSubmit} className="flex flex-col gap-4">
					<div className="flex flex-col gap-3">
						<Label htmlFor={`qty-${group.id}`}>Quantity</Label>
						<Input
							id={`qty-${group.id}`}
							name="quantity"
							type="number"
							min="1"
							max={group.stock}
							defaultValue="1"
						/>
						<p className="text-xs text-muted-foreground">{group.stock} in stock</p>
					</div>
					<div className="flex flex-col gap-3">
						<Label htmlFor={`reason-${group.id}`}>Reason</Label>
						<Textarea
							id={`reason-${group.id}`}
							name="reason"
							placeholder="e.g. Frame hinge cracked in transit"
						/>
					</div>
				</form>
				<DialogFooter>
					<DialogClose render={<Button variant="outline">Cancel</Button>} />
					<Button type="submit" form={`defect-form-${group.id}`} variant="destructive" disabled={submitting}>
						{submitting ? "Logging…" : "Log defect"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function buildColumns({ batches, items, onView, onSell, onDefect }) {
	const batchLabel = (batchId) => {
		if (!batchId) return "N/A";
		const b = batches.find((x) => x.id === batchId);
		return b ? b.batchNumber : "N/A";
	};

	return columnHelper.columns([
		columnHelper.display({
			id: "drag",
			header: () => null,
			cell: ({ row }) => <DragHandle id={row.original.id} />,
			size: 40,
		}),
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
		columnHelper.accessor("model", {
			header: "Model",
			cell: ({ row }) => (
				<Button
					variant="link"
					className="h-auto p-0 text-left font-medium"
					onClick={() => onView(row.original)}
				>
					<IconBarcode className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
					<span className="flex flex-col items-start">
						<span className="truncate">{row.original.model}</span>
						<span className="text-xs font-normal text-muted-foreground">
							{row.original.memberIds.length > 1
								? `${row.original.memberIds.length} entries`
								: batchLabel(row.original.batchId)}
						</span>
					</span>
				</Button>
			),
			enableHiding: false,
		}),
		columnHelper.accessor("brand", {
			header: "Brand",
			cell: ({ row }) => <span className="text-muted-foreground">{row.original.brand}</span>,
		}),
		columnHelper.accessor("category", {
			// The fixed Sunglasses/Frame/Spectacles type, not the product's own
			// category — see the separate "category" display column below for
			// the real, admin-managed one (from Input Manager).
			header: "Type",
			cell: ({ row }) => (
				<Badge variant="outline" className="px-1.5 text-muted-foreground">
					{row.original.category}
				</Badge>
			),
		}),
		columnHelper.display({
			id: "productCategory",
			header: "Category",
			cell: ({ row }) =>
				row.original.productCategory ? (
					<Badge variant="secondary" className="px-1.5">
						{row.original.productCategory}
					</Badge>
				) : (
					<span className="text-muted-foreground">—</span>
				),
		}),
		columnHelper.accessor("stock", {
			header: () => <div className="w-full text-right">Stock</div>,
			cell: ({ row }) => (
				<div className="flex items-center justify-end gap-1 tabular-nums">
					<span>{row.original.stock}</span>
				</div>
			),
		}),
		columnHelper.accessor("price", {
			header: () => <div className="w-full text-right">Selling price</div>,
			cell: ({ row }) => (
				<div className="text-right tabular-nums">
					{formatMoney(Number(row.original.price) || 0)}
				</div>
			),
		}),
		columnHelper.display({
			id: "status",
			header: "Status",
			cell: ({ row }) => {
				const status = getStockStatus(row.original);
				return (
					<Badge className={cn("gap-1 px-1.5 text-[11px]", getStatusColor(status))}>
						{getStatusIcon(status)}
						{status}
					</Badge>
				);
			},
		}),
		columnHelper.display({
			id: "batch",
			header: "Batch",
			cell: ({ row }) => (
				<div className="flex items-center gap-1 text-muted-foreground">
					<IconBuildingStore className="hidden size-3.5 shrink-0 sm:inline" />
					<span className="truncate">{batchLabel(row.original.batchId)}</span>
				</div>
			),
		}),
		columnHelper.display({
			id: "actions",
			header: () => <div className="text-right">Actions</div>,
			cell: ({ row }) => {
				const group = row.original;
				// Re-read live stock across the group's underlying entries so the
				// disabled state reflects the store, not a stale memoized sum.
				const liveStock = group.memberIds.reduce((sum, id) => {
					const live = items.find((i) => i.id === id);
					return sum + (live ? Number(live.stock) || 0 : 0);
				}, 0);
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
								<DropdownMenuItem onClick={() => onView(group)}>
									<IconEye className="size-3.5" />
									View
								</DropdownMenuItem>
								<DropdownMenuItem disabled={liveStock <= 0} onClick={() => onSell(group)}>
									<IconShoppingCart className="size-3.5" />
									Mark sold
								</DropdownMenuItem>
								<DropdownMenuItem disabled={liveStock <= 0} onClick={() => onDefect(group)}>
									<IconAlertTriangle className="size-3.5" />
									Report defect
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);
			},
		}),
	]);
}

export function GlassesTable({ categoryFilter } = {}) {
	const { items: allItems, batches } = useInventory();
	const { categories } = useInputs();
	// A category page (Frame/Sunglasses/Spectacles) narrows to its own items
	// before anything else runs, so grouping, brand options, and every filter
	// below only ever see that category's rows.
	const items = React.useMemo(
		() => (categoryFilter ? allItems.filter((i) => i.category === categoryFilter) : allItems),
		[allItems, categoryFilter]
	);
	const [rowSelection, setRowSelection] = React.useState({});
	const [columnVisibility, setColumnVisibility] = React.useState({});
	const [columnFilters, setColumnFilters] = React.useState([]);
	const [sorting, setSorting] = React.useState([]);
	const [sortValue, setSortValue] = React.useState("");
	const [filters, setFilters] = React.useState(DEFAULT_FILTERS);
	const [showAdvanced, setShowAdvanced] = React.useState(false);
	const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });
	const [orderIds, setOrderIds] = React.useState(null);

	const [viewingItem, setViewingItem] = React.useState(null);
	const [viewOpen, setViewOpen] = React.useState(false);
	const [sellGroup, setSellGroup] = React.useState(null);
	const [sellOpen, setSellOpen] = React.useState(false);
	const [defectGroup, setDefectGroup] = React.useState(null);
	const [defectOpen, setDefectOpen] = React.useState(false);

	const sortableId = React.useId();
	const sensors = useSensors(
		useSensor(MouseSensor, {}),
		useSensor(TouchSensor, {}),
		useSensor(KeyboardSensor, {})
	);

	const setFilter = React.useCallback((key, value) => {
		setFilters((f) => ({ ...f, [key]: value }));
		// Any filter change can shrink the result set below the current page.
		setPagination((p) => ({ ...p, pageIndex: 0 }));
	}, []);

	const columns = React.useMemo(
		() =>
			buildColumns({
				batches,
				items,
				onView: (item) => {
					setViewingItem(item);
					setViewOpen(true);
				},
				onSell: (group) => {
					setSellGroup(group);
					setSellOpen(true);
				},
				onDefect: (group) => {
					setDefectGroup(group);
					setDefectOpen(true);
				},
			}),
		[batches, items]
	);

	const grouped = React.useMemo(() => groupItems(items), [items]);

	const brandOptions = React.useMemo(
		() => [...new Set(grouped.map((g) => g.brand).filter(Boolean))].sort(),
		[grouped]
	);

	// The item Types actually present in this exact table, not a fixed
	// guess — so a Frame-only page never offers a "Lens" pill that would
	// just show zero results. (The real, dynamic Category filter below
	// pulls from useInputs().categories instead, since that one should
	// offer every category the business has, not just ones already used.)
	const categoryOptions = React.useMemo(
		() => [...new Set(grouped.map((g) => g.category).filter(Boolean))].sort(),
		[grouped]
	);

	const dateRange = React.useMemo(() => rangeFor(filters.dateRange), [filters.dateRange]);

	// Everything except the status filter. The status pills show how many rows
	// each one *would* return, so their counts have to be computed against a
	// set that the status filter hasn't already narrowed.
	const baseFiltered = React.useMemo(() => {
		const needle = filters.search.trim().toLowerCase();
		const minPrice = filters.minPrice === "" ? null : Number(filters.minPrice);
		const maxPrice = filters.maxPrice === "" ? null : Number(filters.maxPrice);
		const minStock = filters.minStock === "" ? null : Number(filters.minStock);
		const maxStock = filters.maxStock === "" ? null : Number(filters.maxStock);

		return grouped.filter((g) => {
			if (needle) {
				const haystack = [g.model, g.brand, g.category, g.productCategory, g.supplier]
					.filter(Boolean)
					.join(" ")
					.toLowerCase();
				if (!haystack.includes(needle)) return false;
			}
			if (filters.category !== "all" && g.category !== filters.category) return false;
			if (filters.productCategory !== "all" && g.productCategory !== filters.productCategory) return false;
			if (filters.brand !== "all" && g.brand !== filters.brand) return false;
			if (filters.batch !== "all" && (g.batchId || "none") !== filters.batch) return false;

			if (dateRange) {
				const added = toMillis(g.createdAt);
				// A row with no usable date can't be proven to fall inside the
				// window, so a date filter excludes it rather than guessing.
				if (added === null) return false;
				if (added < dateRange.start.getTime() || added > dateRange.end.getTime()) return false;
			}

			const price = Number(g.price) || 0;
			if (minPrice !== null && price < minPrice) return false;
			if (maxPrice !== null && price > maxPrice) return false;

			const stock = Number(g.stock) || 0;
			if (minStock !== null && stock < minStock) return false;
			if (maxStock !== null && stock > maxStock) return false;

			return true;
		});
	}, [grouped, filters, dateRange]);

	const statusCounts = React.useMemo(() => {
		const counts = { all: baseFiltered.length, "In stock": 0, "Low stock": 0, "Out of stock": 0 };
		for (const g of baseFiltered) counts[getStockStatus(g)] += 1;
		return counts;
	}, [baseFiltered]);

	const filtered = React.useMemo(
		() =>
			filters.status === "all"
				? baseFiltered
				: baseFiltered.filter((g) => getStockStatus(g) === filters.status),
		[baseFiltered, filters.status]
	);

	// One chip per applied filter so what's narrowing the list is visible at a
	// glance, and each is individually dismissable. Status and date range are
	// left out — the pills and the date select already show those inline.
	const activeChips = React.useMemo(() => {
		const chips = [];
		if (filters.search)
			chips.push({ key: "search", label: `"${filters.search}"`, reset: "", icon: IconSearch });
		if (filters.category !== "all")
			chips.push({ key: "category", label: filters.category, reset: "all", icon: IconFilter });
		if (filters.productCategory !== "all")
			chips.push({
				key: "productCategory",
				label: filters.productCategory,
				reset: "all",
				icon: IconFilter,
			});
		if (filters.brand !== "all")
			chips.push({ key: "brand", label: filters.brand, reset: "all", icon: IconBuildingStore });
		if (filters.batch !== "all") {
			const b = batches.find((x) => x.id === filters.batch);
			chips.push({
				key: "batch",
				label: filters.batch === "none" ? "Unlinked" : b?.batchNumber || filters.batch,
				reset: "all",
				icon: IconPackage,
			});
		}
		if (filters.minPrice !== "")
			chips.push({
				key: "minPrice",
				label: `Price ≥ ${formatMoney(filters.minPrice)}`,
				reset: "",
				icon: IconCurrencyDollar,
			});
		if (filters.maxPrice !== "")
			chips.push({
				key: "maxPrice",
				label: `Price ≤ ${formatMoney(filters.maxPrice)}`,
				reset: "",
				icon: IconCurrencyDollar,
			});
		if (filters.minStock !== "")
			chips.push({ key: "minStock", label: `Stock ≥ ${filters.minStock}`, reset: "", icon: IconRuler });
		if (filters.maxStock !== "")
			chips.push({ key: "maxStock", label: `Stock ≤ ${filters.maxStock}`, reset: "", icon: IconRuler });
		return chips;
	}, [filters, batches]);

	// Drag reordering is a local, session-only view of the list — the
	// underlying inventory data doesn't carry a persisted sort order.
	const data = React.useMemo(() => {
		if (!orderIds) return filtered;
		const byId = new Map(filtered.map((i) => [i.id, i]));
		const ordered = orderIds.map((id) => byId.get(id)).filter(Boolean);
		const remaining = filtered.filter((i) => !orderIds.includes(i.id));
		return [...ordered, ...remaining];
	}, [filtered, orderIds]);

	const dataIds = React.useMemo(() => data.map(({ id }) => id), [data]);

	const table = useTable({
		features,
		data,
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

	// Exports exactly what's on screen — every active filter applies, so the
	// file matches the list the user is looking at rather than the whole
	// catalog.
	const handleExport = React.useCallback(() => {
		const headers = [
			"Model",
			"Brand",
			"Type",
			"Category",
			"Stock",
			"Reorder level",
			"Cost price",
			"Price",
			"Sold",
			"Status",
			"Batch",
			"Supplier",
		];

		const batchNumberFor = (batchId) =>
			batchId ? batches.find((b) => b.id === batchId)?.batchNumber || "" : "";

		const rows = filtered.map((g) => [
			g.model,
			g.brand,
			g.category,
			g.productCategory ?? "",
			g.stock ?? 0,
			g.reorderLevel ?? 0,
			g.costPrice ?? "",
			g.price ?? "",
			g.sold ?? 0,
			getStockStatus(g),
			batchNumberFor(g.batchId),
			g.supplier ?? "",
		]);

		// Quote everything and double any embedded quotes — model names and
		// specs can legitimately contain commas.
		const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
		const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");

		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `inventory-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);

		toast.success(`Exported ${rows.length} product${rows.length === 1 ? "" : "s"}`);
	}, [filtered, batches]);

	function handleDragEnd(event) {
		const { active, over } = event;
		if (active && over && active.id !== over.id) {
			const oldIndex = dataIds.indexOf(active.id);
			const newIndex = dataIds.indexOf(over.id);
			setOrderIds(arrayMove(dataIds, oldIndex, newIndex));
		}
	}

	return (
		<div className="w-full flex-col justify-start gap-6">
			<div className="flex flex-col gap-3 px-4 lg:px-6">
				<div className="flex flex-wrap items-center gap-2">
					<Select value={filters.dateRange} onValueChange={(v) => setFilter("dateRange", v)}>
						<SelectTrigger
							className="h-9 w-fit cursor-pointer rounded-lg"
							aria-label="Date range"
						>
							<SelectValue placeholder="Date range" />
						</SelectTrigger>
						<SelectContent>
							{DATE_RANGE_OPTIONS.map((o) => (
								<SelectItem key={o.value} value={o.value}>
									{o.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>

					{dateRange && (
						<div className="flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm text-muted-foreground">
							<IconCalendar className="size-3.5" />
							{shortDate(dateRange.start)} – {shortDate(dateRange.end)}
						</div>
					)}

					<div className="mx-1 hidden h-6 w-px bg-border sm:block" />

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
					{STATUS_OPTIONS.map((o) => (
						<button
							key={o.value}
							type="button"
							onClick={() => setFilter("status", o.value)}
							className={cn(
								"flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
								filters.status === o.value
									? "border-foreground/20 bg-muted text-foreground"
									: "text-muted-foreground hover:bg-muted/50"
							)}
						>
							{o.label}
							<span className="rounded bg-muted-foreground/15 px-1.5 py-0.5 text-xs tabular-nums">
								{statusCounts[o.value]}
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
						<AddItemDialog categoryFilter={categoryFilter} />
					</div>
				</div>

				{showAdvanced && (
					<div className="flex flex-wrap items-end gap-4 rounded-lg border bg-muted/20 p-3">
						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Search</Label>
							<div className="relative">
								<IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
								<Input
									placeholder="Model, brand, batch…"
									className="h-8 w-56 pl-8"
									value={filters.search}
									onChange={(e) => setFilter("search", e.target.value)}
									aria-label="Search inventory"
								/>
							</div>
						</div>

						{!categoryFilter && (
							<div className="flex flex-col gap-1.5">
								{/* The fixed Sunglasses/Frame/Spectacles type — which shop
								    page this product belongs to. Only shown on the combined
								    Items view; a single-type page has already locked this via
								    categoryFilter. */}
								<Label className="text-xs text-muted-foreground">Type</Label>
								<Select value={filters.category} onValueChange={(v) => setFilter("category", v)}>
									<SelectTrigger className="h-8 w-40" aria-label="Type">
										<SelectValue placeholder="Type" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All types</SelectItem>
										{categoryOptions.map((c) => (
											<SelectItem key={c} value={c}>
												{c}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						)}

						<div className="flex flex-col gap-1.5">
							{/* The real, admin-managed category from Input Manager —
							    sourced from useInputs().categories, not derived from
							    whatever's on the items already in this table. */}
							<Label className="text-xs text-muted-foreground">Category</Label>
							<Select
								value={filters.productCategory}
								onValueChange={(v) => setFilter("productCategory", v)}
							>
								<SelectTrigger className="h-8 w-40" aria-label="Category">
									<SelectValue placeholder="Category" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All categories</SelectItem>
									{categories?.map((c) => (
										<SelectItem key={c} value={c}>
											{c}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Brand</Label>
							<Select value={filters.brand} onValueChange={(v) => setFilter("brand", v)}>
								<SelectTrigger className="h-8 w-40" aria-label="Brand">
									<SelectValue placeholder="Brand" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All brands</SelectItem>
									{brandOptions.map((b) => (
										<SelectItem key={b} value={b}>
											{b}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Batch</Label>
							<Select value={filters.batch} onValueChange={(v) => setFilter("batch", v)}>
								<SelectTrigger className="h-8 w-40" aria-label="Batch">
									<SelectValue placeholder="Batch" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All batches</SelectItem>
									<SelectItem value="none">Not linked to a batch</SelectItem>
									{batches.map((b) => (
										<SelectItem key={b.id} value={b.id}>
											{b.batchNumber}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Arrange</Label>
							<Select
								value={sortValue}
								onValueChange={(value) => {
									setSortValue(value);
									const opt = SORT_OPTIONS.find((o) => o.value === value);
									setSorting(opt ? opt.sort : []);
								}}
							>
								<SelectTrigger className="h-8 w-44" aria-label="Arrange">
									<IconArrowsSort className="mr-1 size-3.5 text-muted-foreground" />
									<SelectValue placeholder="Arrange" />
								</SelectTrigger>
								<SelectContent>
									{SORT_OPTIONS.map((opt) => (
										<SelectItem key={opt.value} value={opt.value}>
											{opt.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Price range (TSh)</Label>
							<div className="flex items-center gap-2">
								<Input
									type="number"
									min="0"
									placeholder="Min"
									className="h-8 w-24"
									value={filters.minPrice}
									onChange={(e) => setFilter("minPrice", e.target.value)}
									aria-label="Minimum price"
								/>
								<span className="text-muted-foreground">–</span>
								<Input
									type="number"
									min="0"
									placeholder="Max"
									className="h-8 w-24"
									value={filters.maxPrice}
									onChange={(e) => setFilter("maxPrice", e.target.value)}
									aria-label="Maximum price"
								/>
							</div>
						</div>
						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Stock range (units)</Label>
							<div className="flex items-center gap-2">
								<Input
									type="number"
									min="0"
									placeholder="Min"
									className="h-8 w-24"
									value={filters.minStock}
									onChange={(e) => setFilter("minStock", e.target.value)}
									aria-label="Minimum stock"
								/>
								<span className="text-muted-foreground">–</span>
								<Input
									type="number"
									min="0"
									placeholder="Max"
									className="h-8 w-24"
									value={filters.maxStock}
									onChange={(e) => setFilter("maxStock", e.target.value)}
									aria-label="Maximum stock"
								/>
							</div>
						</div>
					</div>
				)}

				<div className="flex flex-wrap items-center gap-2">
					<span className="text-sm text-muted-foreground">
						{filtered.length} of {grouped.length} product{grouped.length === 1 ? "" : "s"}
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
			<div className="relative flex flex-col gap-4 overflow-auto px-4 pt-4 lg:px-6">
				<div className="overflow-x-auto rounded-lg border border-border/50 bg-background/40 backdrop-blur-sm">
					<div className="min-w-[900px]">
						<DndContext
							collisionDetection={closestCenter}
							modifiers={[restrictToVerticalAxis]}
							onDragEnd={handleDragEnd}
							sensors={sensors}
							id={sortableId}
						>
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
										<SortableContext items={dataIds} strategy={verticalListSortingStrategy}>
											{table.getRowModel().rows.map((row) => (
												<DraggableRow key={row.id} row={row} />
											))}
										</SortableContext>
									) : (
										<TableRow>
											<TableCell colSpan={columns.length} className="h-24 text-center text-sm text-muted-foreground">
												No glasses match these filters.
											</TableCell>
										</TableRow>
									)}
								</TableBody>
							</Table>
						</DndContext>
					</div>
				</div>
				<div className="flex items-center justify-between px-4">
					<div className="hidden flex-1 text-sm text-muted-foreground lg:flex">
						{table.getFilteredSelectedRowModel().rows.length} of{" "}
						{table.getFilteredRowModel().rows.length} row(s) selected.
					</div>
					<div className="flex w-full items-center gap-8 lg:w-fit">
						<div className="hidden items-center gap-2 lg:flex">
							<Label htmlFor="rows-per-page" className="text-sm font-medium">
								Rows per page
							</Label>
							<Select
								value={`${table.state.pagination.pageSize}`}
								onValueChange={(value) => table.setPageSize(Number(value))}
							>
								<SelectTrigger size="sm" className="w-20" id="rows-per-page">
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
						<div className="ml-auto flex items-center gap-1 lg:ml-0">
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

			<GlassViewerDialog item={viewingItem} open={viewOpen} onOpenChange={setViewOpen} />
			{sellGroup && (
				<MarkSoldDialog
					key={sellGroup.id}
					group={sellGroup}
					open={sellOpen}
					onOpenChange={setSellOpen}
				/>
			)}
			{defectGroup && (
				<ReportDefectDialog group={defectGroup} open={defectOpen} onOpenChange={setDefectOpen} />
			)}
		</div>
	);
}
