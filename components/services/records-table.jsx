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
	IconCalendar,
	IconChevronLeft,
	IconChevronRight,
	IconChevronsLeft,
	IconChevronsRight,
	IconDownload,
	IconFileText,
	IconGripVertical,
	IconPencil,
	IconPlus,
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

import { useServices } from "@/lib/services-store";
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
	DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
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

const hasAllergy = (p) => !!p.allergies && p.allergies.toLowerCase() !== "none known";

const ALLERGY_OPTIONS = [
	{ value: "has", label: "Has allergies" },
	{ value: "none", label: "None known" },
];

const SORT_OPTIONS = [
	{ value: "visit-desc", label: "Last visit (newest)", sort: [{ id: "lastVisit", desc: true }] },
	{ value: "visit-asc", label: "Last visit (oldest)", sort: [{ id: "lastVisit", desc: false }] },
	{ value: "name-asc", label: "Name (A–Z)", sort: [{ id: "name", desc: false }] },
	{ value: "name-desc", label: "Name (Z–A)", sort: [{ id: "name", desc: true }] },
];

const DATE_RANGE_OPTIONS = [
	{ value: "30d", label: "Visited last 30 days", days: 30 },
	{ value: "3m", label: "Visited last 3 months", days: 90 },
	{ value: "1y", label: "Visited last year", days: 365 },
	{ value: "all", label: "All time", days: null },
];

const DEFAULT_FILTERS = {
	search: "",
	allergy: "all",
	dateRange: "all",
};

/** Inclusive day-bounded window ending today for the selected preset, or null for "all time". */
function rangeFor(preset) {
	const opt = DATE_RANGE_OPTIONS.find((o) => o.value === preset);
	if (!opt || opt.days === null) return null;
	const end = new Date();
	end.setHours(23, 59, 59, 999);
	const start = new Date();
	start.setDate(start.getDate() - (opt.days - 1));
	start.setHours(0, 0, 0, 0);
	return { start, end };
}

const shortDate = (d) => d.toLocaleDateString(undefined, { day: "numeric", month: "short" });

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
 * PatientDialog
 * One form for both adding and editing a record, and it carries every field
 * the table renders — name, phone, DOB, last visit and allergies — so what
 * you can see in a row is what you can edit here.
 *
 * Pass a `patient` to edit it in place; omit it to create a new record.
 * Open state is controlled when `open`/`onOpenChange` are supplied (the row
 * edit button does that), otherwise it manages itself behind `trigger`.
 */
function PatientDialog({ patient = null, trigger, open: openProp, onOpenChange: onOpenChangeProp }) {
	const { addPatient, updatePatient } = useServices();
	const isControlled = openProp !== undefined;
	const [internalOpen, setInternalOpen] = React.useState(false);
	const open = isControlled ? openProp : internalOpen;
	const setOpen = isControlled ? onOpenChangeProp : setInternalOpen;
	const [isSubmitting, setIsSubmitting] = React.useState(false);
	const isEditing = !!patient;

	async function handleSubmit(e) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const get = (k, fallback = "") => form.get(k) || fallback;

		const entry = {
			name: get("name", "Unnamed patient"),
			dob: get("dob"),
			phone: get("phone"),
			lastVisit: get("lastVisit", new Date().toISOString().slice(0, 10)),
			allergies: get("allergies"),
			notes: get("notes"),
		};

		setIsSubmitting(true);
		try {
			const { didSucceed } = isEditing
				? await updatePatient(patient.id, entry)
				: await addPatient(entry);
			if (didSucceed) {
				toast.success(isEditing ? `${entry.name} updated` : `${entry.name} added to records`);
				setOpen(false);
			} else {
				toast.error(
					isEditing ? "Failed to update record. Please try again." : "Failed to add patient record. Please try again."
				);
			}
		} catch (error) {
			console.error("Error saving patient:", error);
			toast.error("An error occurred. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	}

	// A row's edit button drives this dialog through the controlled `open`
	// prop, so there's no element here to host a trigger.
	const showTrigger = trigger !== null;

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{showTrigger && (
				<DialogTrigger
					render={
						trigger ?? (
							<Button size="sm" className="h-9 gap-1.5 px-3">
								<IconPlus />
								<span className="hidden lg:inline">Add patient</span>
							</Button>
						)
					}
				/>
			)}
			<DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg">
				<DialogHeader className="gap-1 px-6 pt-6">
					<DialogTitle className="flex items-center gap-2">
						<IconFileText className="size-5 text-primary" />
						{isEditing ? "Edit patient record" : "New patient record"}
					</DialogTitle>
					<DialogDescription>
						{isEditing
							? `Update the details for ${patient.name}.`
							: "Contact details, visit history and clinical notes."}
					</DialogDescription>
				</DialogHeader>
				<ScrollArea className="flex-1 px-6">
					<form id="patient-form" onSubmit={handleSubmit} className="flex flex-col gap-4 py-4">
						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="name">Full name</Label>
								<Input id="name" name="name" placeholder="Maria Gonzalez" defaultValue={patient?.name} required />
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="dob">Date of birth</Label>
								<Input id="dob" name="dob" type="date" defaultValue={patient?.dob} />
							</div>
						</div>
						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="phone">Phone</Label>
								<Input id="phone" name="phone" placeholder="340-555-0114" defaultValue={patient?.phone} />
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="lastVisit">Last visit</Label>
								<Input
									id="lastVisit"
									name="lastVisit"
									type="date"
									defaultValue={patient?.lastVisit || new Date().toISOString().slice(0, 10)}
								/>
							</div>
						</div>

						<div className="flex flex-col gap-3">
							<Label htmlFor="allergies">Allergies</Label>
							<Input
								id="allergies"
								name="allergies"
								placeholder="None known"
								defaultValue={patient?.allergies}
							/>
						</div>

						<div className="flex flex-col gap-3">
							<Label htmlFor="notes">Clinical notes</Label>
							<Textarea
								id="notes"
								name="notes"
								placeholder="Optional clinical notes or medical history"
								rows={4}
								defaultValue={patient?.notes}
							/>
						</div>
					</form>
				</ScrollArea>
				<DialogFooter className="bg-transparent px-6 pb-8">
					<DialogClose render={<Button variant="outline">Cancel</Button>} />
					<Button type="submit" form="patient-form" disabled={isSubmitting}>
						{isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Save record"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function buildColumns({ onEdit, onDelete }) {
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
		columnHelper.accessor("name", {
			header: "Patient",
			cell: ({ row }) => (
				<span className="flex flex-col">
					<span className="font-medium">{row.original.name}</span>
					<span className="text-xs text-muted-foreground">{row.original.phone || "—"}</span>
				</span>
			),
			enableHiding: false,
		}),
		columnHelper.accessor("dob", {
			header: "DOB",
			cell: ({ row }) => <span className="text-muted-foreground">{row.original.dob || "—"}</span>,
		}),
		columnHelper.accessor("lastVisit", {
			header: "Last visit",
			cell: ({ row }) => <span className="text-muted-foreground">{row.original.lastVisit || "—"}</span>,
		}),
		columnHelper.display({
			id: "allergies",
			header: "Allergies",
			cell: ({ row }) =>
				hasAllergy(row.original) ? (
					<Badge variant="outline" className="gap-1 border-amber-500/30 px-1.5 text-amber-600 dark:text-amber-400">
						<IconAlertTriangle className="size-3" />
						{row.original.allergies}
					</Badge>
				) : (
					<span className="text-muted-foreground">None known</span>
				),
		}),
		columnHelper.display({
			id: "actions",
			header: () => <div className="text-right">Actions</div>,
			// Both actions sit in the row as their own icon buttons — nothing is
			// hidden behind an overflow menu.
			cell: ({ row }) => {
				const p = row.original;
				return (
					<div className="flex items-center justify-end gap-1">
						<Button
							variant="ghost"
							size="icon"
							className="size-7 text-muted-foreground hover:text-foreground"
							onClick={() => onEdit(p)}
							title={`Edit ${p.name}`}
						>
							<IconPencil className="size-4" />
							<span className="sr-only">Edit record</span>
						</Button>
						<Button
							variant="ghost"
							size="icon"
							className="size-7 text-muted-foreground hover:text-destructive"
							onClick={() => onDelete(p)}
							title={`Delete ${p.name}`}
						>
							<IconTrash className="size-4" />
							<span className="sr-only">Delete record</span>
						</Button>
					</div>
				);
			},
		}),
	]);
}

/**
 * RecordsTable
 * Same shape as the Shop GlassesTable: search + advanced filters + allergy
 * pills + date range + sort + pagination + drag reorder + CSV export.
 */
export function RecordsTable() {
	const { patients, removePatient } = useServices();

	const [rowSelection, setRowSelection] = React.useState({});
	const [columnVisibility, setColumnVisibility] = React.useState({});
	const [columnFilters, setColumnFilters] = React.useState([]);
	const [sorting, setSorting] = React.useState(SORT_OPTIONS[0].sort);
	const [sortValue, setSortValue] = React.useState(SORT_OPTIONS[0].value);
	const [filters, setFilters] = React.useState(DEFAULT_FILTERS);
	const [showAdvanced, setShowAdvanced] = React.useState(false);
	const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });
	const [orderIds, setOrderIds] = React.useState(null);

	const sortableId = React.useId();
	const sensors = useSensors(
		useSensor(MouseSensor, {}),
		useSensor(TouchSensor, {}),
		useSensor(KeyboardSensor, {})
	);

	const setFilter = React.useCallback((key, value) => {
		setFilters((f) => ({ ...f, [key]: value }));
		setPagination((p) => ({ ...p, pageIndex: 0 }));
	}, []);

	const [editingPatient, setEditingPatient] = React.useState(null);
	const [editOpen, setEditOpen] = React.useState(false);

	const handleDelete = React.useCallback(
		(p) => {
			removePatient(p.id);
			toast.info(`${p.name} removed`);
		},
		[removePatient]
	);

	const handleEdit = React.useCallback((p) => {
		setEditingPatient(p);
		setEditOpen(true);
	}, []);

	const columns = React.useMemo(
		() => buildColumns({ onEdit: handleEdit, onDelete: handleDelete }),
		[handleEdit, handleDelete]
	);

	const dateRange = React.useMemo(() => rangeFor(filters.dateRange), [filters.dateRange]);

	// Everything except the allergy filter, so its pills can show accurate
	// counts for what clicking each one would return.
	const baseFiltered = React.useMemo(() => {
		const needle = filters.search.trim().toLowerCase();

		return patients.filter((p) => {
			if (needle) {
				const haystack = [p.name, p.phone, p.allergies].filter(Boolean).join(" ").toLowerCase();
				if (!haystack.includes(needle)) return false;
			}

			if (dateRange) {
				if (!p.lastVisit) return false;
				const d = new Date(p.lastVisit);
				if (Number.isNaN(d.getTime())) return false;
				if (d < dateRange.start || d > dateRange.end) return false;
			}

			return true;
		});
	}, [patients, filters, dateRange]);

	const allergyCounts = React.useMemo(() => {
		const counts = { all: baseFiltered.length, has: 0, none: 0 };
		for (const p of baseFiltered) counts[hasAllergy(p) ? "has" : "none"] += 1;
		return counts;
	}, [baseFiltered]);

	const filtered = React.useMemo(() => {
		if (filters.allergy === "all") return baseFiltered;
		return baseFiltered.filter((p) => (filters.allergy === "has" ? hasAllergy(p) : !hasAllergy(p)));
	}, [baseFiltered, filters.allergy]);

	const activeChips = React.useMemo(() => {
		const chips = [];
		if (filters.search)
			chips.push({ key: "search", label: `"${filters.search}"`, reset: "", icon: IconSearch });
		return chips;
	}, [filters]);

	const data = React.useMemo(() => {
		if (!orderIds) return filtered;
		const byId = new Map(filtered.map((p) => [p.id, p]));
		const ordered = orderIds.map((id) => byId.get(id)).filter(Boolean);
		const remaining = filtered.filter((p) => !orderIds.includes(p.id));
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

	const handleExport = React.useCallback(() => {
		const headers = ["Patient", "DOB", "Phone", "Last visit", "Allergies", "Notes"];
		const rows = filtered.map((p) => [
			p.name,
			p.dob ?? "",
			p.phone ?? "",
			p.lastVisit ?? "",
			p.allergies ?? "",
			p.notes ?? "",
		]);
		const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
		const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");

		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `patient-records-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);

		toast.success(`Exported ${rows.length} patient${rows.length === 1 ? "" : "s"}`);
	}, [filtered]);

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
						<SelectTrigger className="h-9 w-fit cursor-pointer rounded-lg" aria-label="Date range">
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

					<button
						type="button"
						onClick={() => setFilter("allergy", "all")}
						className={cn(
							"flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
							filters.allergy === "all"
								? "border-foreground/20 bg-muted text-foreground"
								: "text-muted-foreground hover:bg-muted/50"
						)}
					>
						All
						<span className="rounded bg-muted-foreground/15 px-1.5 py-0.5 text-xs tabular-nums">
							{allergyCounts.all}
						</span>
					</button>
					{ALLERGY_OPTIONS.map((o) => (
						<button
							key={o.value}
							type="button"
							onClick={() => setFilter("allergy", o.value)}
							className={cn(
								"flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors",
								filters.allergy === o.value
									? "border-foreground/20 bg-muted text-foreground"
									: "text-muted-foreground hover:bg-muted/50"
							)}
						>
							{o.label}
							<span className="rounded bg-muted-foreground/15 px-1.5 py-0.5 text-xs tabular-nums">
								{allergyCounts[o.value]}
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
						<PatientDialog />
					</div>
				</div>

				{showAdvanced && (
					<div className="flex flex-wrap items-end gap-4 rounded-lg border bg-muted/20 p-3">
						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Search</Label>
							<div className="relative">
								<IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
								<Input
									placeholder="Name, phone, allergy…"
									className="h-8 w-56 pl-8"
									value={filters.search}
									onChange={(e) => setFilter("search", e.target.value)}
									aria-label="Search patients"
								/>
							</div>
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
								<SelectTrigger className="h-8 w-52" aria-label="Arrange">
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
					</div>
				)}

				<div className="flex flex-wrap items-center gap-2">
					<span className="text-sm text-muted-foreground">
						{filtered.length} of {patients.length} patient{patients.length === 1 ? "" : "s"}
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
												No patient records match these filters.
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
							<Label htmlFor="records-rows-per-page" className="text-sm font-medium">
								Rows per page
							</Label>
							<Select
								value={`${table.state.pagination.pageSize}`}
								onValueChange={(value) => table.setPageSize(Number(value))}
							>
								<SelectTrigger size="sm" className="w-20" id="records-rows-per-page">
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

			{/* Row "edit" button drives this one through controlled open state,
			    so it renders no trigger of its own. */}
			<PatientDialog
				key={editingPatient?.id ?? "none"}
				patient={editingPatient}
				trigger={null}
				open={editOpen}
				onOpenChange={setEditOpen}
			/>
		</div>
	);
}
