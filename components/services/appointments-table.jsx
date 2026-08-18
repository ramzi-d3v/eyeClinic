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
	IconArrowsSort,
	IconCalendar,
	IconCheck,
	IconChevronLeft,
	IconChevronRight,
	IconChevronsLeft,
	IconChevronsRight,
	IconDotsVertical,
	IconDownload,
	IconGripVertical,
	IconPlus,
	IconSearch,
	IconStethoscope,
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

import { APPOINTMENT_SERVICES, useServices } from "@/lib/services-store";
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

const statusBadgeClass = {
	Scheduled: "border-blue-500/30 text-blue-600 dark:text-blue-400",
	Completed: "border-green-500/30 text-green-600 dark:text-green-400",
	Cancelled: "border-red-500/30 text-red-600 dark:text-red-400",
	"No-show": "border-amber-500/30 text-amber-600 dark:text-amber-400",
};

const STATUS_OPTIONS = [
	{ value: "Scheduled", label: "Scheduled" },
	{ value: "Completed", label: "Completed" },
	{ value: "Cancelled", label: "Cancelled" },
	{ value: "No-show", label: "No-show" },
];

const SORT_OPTIONS = [
	{ value: "date-asc", label: "Date (soonest first)", sort: [{ id: "when", desc: false }] },
	{ value: "date-desc", label: "Date (latest first)", sort: [{ id: "when", desc: true }] },
	{ value: "patient-asc", label: "Patient (A–Z)", sort: [{ id: "patientName", desc: false }] },
	{ value: "patient-desc", label: "Patient (Z–A)", sort: [{ id: "patientName", desc: true }] },
];

const DATE_RANGE_OPTIONS = [
	{ value: "today", label: "Today", days: 0 },
	{ value: "7d", label: "Next/last 7 days", days: 7 },
	{ value: "30d", label: "Next/last 30 days", days: 30 },
	{ value: "all", label: "All time", days: null },
];

const DEFAULT_FILTERS = {
	search: "",
	service: "all",
	status: "all",
	dateRange: "all",
};

/** Inclusive day-bounded window centered on today for the selected preset, or null for "all time". */
function rangeFor(preset) {
	const opt = DATE_RANGE_OPTIONS.find((o) => o.value === preset);
	if (!opt || opt.days === null) return null;
	const start = new Date();
	start.setHours(0, 0, 0, 0);
	const end = new Date();
	end.setDate(end.getDate() + opt.days);
	end.setHours(23, 59, 59, 999);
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

function AddAppointmentDialog() {
	const { addAppointment, doctors = [] } = useServices();
	const [open, setOpen] = React.useState(false);
	const [isSubmitting, setIsSubmitting] = React.useState(false);
	const [selectedDoctor, setSelectedDoctor] = React.useState(
		doctors[0]?.name || "Dr. Alicia Ferrer"
	);

	React.useEffect(() => {
		if (doctors.length > 0 && (!selectedDoctor || selectedDoctor === "Dr. Alicia Ferrer")) {
			setSelectedDoctor(doctors[0].name);
		}
	}, [doctors]);

	async function handleSubmit(e) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const get = (k, fallback = "") => form.get(k) || fallback;
		
		setIsSubmitting(true);
		try {
			const { didSucceed } = await addAppointment({
				patientName: get("patientName", "Walk-in patient"),
				phone: get("phone"),
				service: get("service", "Eye exam"),
				optometrist: selectedDoctor || get("optometrist", "Unassigned"),
				date: get("date", new Date().toISOString().slice(0, 10)),
				time: get("time", "09:00"),
				notes: get("notes"),
			});
			if (didSucceed) {
				toast.success(`Appointment booked for ${get("patientName", "walk-in patient")}`);
				setOpen(false);
			} else {
				toast.error("Failed to book appointment. Please try again.");
			}
		} catch (error) {
			console.error("Error creating appointment:", error);
			toast.error("An error occurred. Please try again.");
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger
				render={
					<Button size="sm" className="h-9 gap-1.5 px-3">
						<IconPlus />
						<span className="hidden lg:inline">Book appointment</span>
					</Button>
				}
			/>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<IconCalendar className="size-5 text-primary" />
						Book appointment
					</DialogTitle>
					<DialogDescription>Schedule a patient visit.</DialogDescription>
				</DialogHeader>
				<form id="appointment-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col gap-3">
							<Label htmlFor="patientName">Patient name</Label>
							<Input id="patientName" name="patientName" placeholder="Maria Gonzalez" required />
						</div>
						<div className="flex flex-col gap-3">
							<Label htmlFor="phone">Phone</Label>
							<Input id="phone" name="phone" placeholder="340-555-0114" />
						</div>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col gap-3">
							<Label htmlFor="service">Service</Label>
							<Select name="service" defaultValue="Eye exam">
								<SelectTrigger id="service" className="w-full">
									<SelectValue placeholder="Select a service" />
								</SelectTrigger>
								<SelectContent>
									{APPOINTMENT_SERVICES.map((s) => (
										<SelectItem key={s} value={s}>
											{s}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div className="flex flex-col gap-3">
							<Label htmlFor="optometrist">Doctor / Optometrist</Label>
							<Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
								<SelectTrigger id="optometrist" className="w-full">
									<SelectValue placeholder="Select doctor" />
								</SelectTrigger>
								<SelectContent>
									{doctors.map((d) => (
										<SelectItem key={d.id || d.name} value={d.name}>
											{d.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col gap-3">
							<Label htmlFor="date">Date</Label>
							<Input id="date" name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} />
						</div>
						<div className="flex flex-col gap-3">
							<Label htmlFor="time">Time</Label>
							<Input id="time" name="time" type="time" defaultValue="09:00" />
						</div>
					</div>
					<div className="flex flex-col gap-3">
						<Label htmlFor="notes">Notes</Label>
						<Textarea id="notes" name="notes" placeholder="Reason for visit, reminders…" />
					</div>
				</form>
				<DialogFooter>
					<DialogClose render={<Button variant="outline">Cancel</Button>} />
					<Button type="submit" form="appointment-form">
						Book appointment
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function buildColumns({ onUpdateStatus, onDelete }) {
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
		columnHelper.accessor("patientName", {
			header: "Patient",
			cell: ({ row }) => (
				<span className="flex flex-col">
					<span className="font-medium">{row.original.patientName}</span>
					<span className="text-xs text-muted-foreground">{row.original.phone || "—"}</span>
				</span>
			),
			enableHiding: false,
		}),
		columnHelper.accessor("service", {
			header: "Service",
			cell: ({ row }) => <span className="text-muted-foreground">{row.original.service}</span>,
		}),
		columnHelper.accessor("optometrist", {
			header: "Optometrist",
			cell: ({ row }) => <span className="text-muted-foreground">{row.original.optometrist}</span>,
		}),
		columnHelper.accessor("when", {
			header: "Date & time",
			cell: ({ row }) => (
				<span className="text-muted-foreground">
					{row.original.date} · {row.original.time}
				</span>
			),
		}),
		columnHelper.display({
			id: "status",
			header: "Status",
			cell: ({ row }) => (
				<Badge variant="outline" className={cn("px-1.5", statusBadgeClass[row.original.status] || "")}>
					{row.original.status}
				</Badge>
			),
		}),
		columnHelper.display({
			id: "actions",
			header: () => <div className="text-right">Actions</div>,
			cell: ({ row }) => {
				const appt = row.original;
				return (
					<div className="flex items-center justify-end gap-1">
						{appt.status === "Scheduled" && (
							<>
								<Button
									variant="ghost"
									size="icon"
									className="size-7 text-muted-foreground"
									onClick={() => onUpdateStatus(appt, "Completed")}
								>
									<IconCheck className="size-4" />
									<span className="sr-only">Mark completed</span>
								</Button>
								<Button
									variant="ghost"
									size="icon"
									className="size-7 text-muted-foreground"
									onClick={() => onUpdateStatus(appt, "Cancelled")}
								>
									<IconX className="size-4" />
									<span className="sr-only">Cancel</span>
								</Button>
							</>
						)}
						<DropdownMenu>
							<DropdownMenuTrigger
								render={
									<Button
										variant="ghost"
										size="icon"
										className="size-7 text-muted-foreground data-[state=open]:bg-muted"
									>
										<IconDotsVertical className="size-4" />
										<span className="sr-only">Open menu</span>
									</Button>
								}
							/>
							<DropdownMenuContent align="end" className="w-40">
								{appt.status === "Scheduled" && (
									<DropdownMenuItem onClick={() => onUpdateStatus(appt, "No-show")}>
										Mark no-show
									</DropdownMenuItem>
								)}
								<DropdownMenuItem variant="destructive" onClick={() => onDelete(appt)}>
									<IconTrash className="size-4" />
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

/**
 * AppointmentsTable
 * Same shape as the Shop GlassesTable: search + advanced filters + status
 * pills + date range + sort + pagination + drag reorder + CSV export.
 *
 * `statusFilter`/`serviceFilter` hard pre-scope the list (mirrors
 * GlassesTable's `categoryFilter`) — pass one from a dedicated page (e.g.
 * "Scheduled" or "Eye exam") and the matching control disappears from the
 * advanced panel since it's no longer a choice the page offers.
 */
export function AppointmentsTable({ statusFilter, serviceFilter } = {}) {
	const { appointments: allAppointments, updateAppointment, removeAppointment } = useServices();

	const scoped = React.useMemo(() => {
		let list = allAppointments;
		if (statusFilter) list = list.filter((a) => a.status === statusFilter);
		if (serviceFilter) list = list.filter((a) => a.service === serviceFilter);
		return list;
	}, [allAppointments, statusFilter, serviceFilter]);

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

	const handleUpdateStatus = React.useCallback(
		(appt, status) => {
			updateAppointment(appt.id, { status });
			if (status === "Completed") toast.success(`${appt.patientName} marked completed`);
			else if (status === "Cancelled") toast.info(`${appt.patientName} cancelled`);
			else toast.info(`${appt.patientName} marked no-show`);
		},
		[updateAppointment]
	);

	const handleDelete = React.useCallback(
		(appt) => {
			removeAppointment(appt.id);
			toast.info("Appointment removed");
		},
		[removeAppointment]
	);

	const columns = React.useMemo(
		() => buildColumns({ onUpdateStatus: handleUpdateStatus, onDelete: handleDelete }),
		[handleUpdateStatus, handleDelete]
	);

	const dateRange = React.useMemo(() => rangeFor(filters.dateRange), [filters.dateRange]);

	// Everything except status, so the status pills can show accurate counts
	// for what clicking each one would return.
	const baseFiltered = React.useMemo(() => {
		const needle = filters.search.trim().toLowerCase();

		return scoped
			.map((a) => ({ ...a, when: `${a.date}${a.time}` }))
			.filter((a) => {
				if (needle) {
					const haystack = [a.patientName, a.phone, a.service, a.optometrist]
						.filter(Boolean)
						.join(" ")
						.toLowerCase();
					if (!haystack.includes(needle)) return false;
				}
				if (!serviceFilter && filters.service !== "all" && a.service !== filters.service) return false;

				if (dateRange) {
					const d = new Date(a.date);
					if (Number.isNaN(d.getTime())) return false;
					if (d < dateRange.start || d > dateRange.end) return false;
				}

				return true;
			});
	}, [scoped, filters, dateRange, serviceFilter]);

	const statusCounts = React.useMemo(() => {
		const counts = { all: baseFiltered.length, Scheduled: 0, Completed: 0, Cancelled: 0, "No-show": 0 };
		for (const a of baseFiltered) counts[a.status] = (counts[a.status] || 0) + 1;
		return counts;
	}, [baseFiltered]);

	const filtered = React.useMemo(() => {
		if (statusFilter) return baseFiltered;
		return filters.status === "all" ? baseFiltered : baseFiltered.filter((a) => a.status === filters.status);
	}, [baseFiltered, filters.status, statusFilter]);

	const activeChips = React.useMemo(() => {
		const chips = [];
		if (filters.search)
			chips.push({ key: "search", label: `"${filters.search}"`, reset: "", icon: IconSearch });
		if (!serviceFilter && filters.service !== "all")
			chips.push({ key: "service", label: filters.service, reset: "all", icon: IconStethoscope });
		return chips;
	}, [filters, serviceFilter]);

	const data = React.useMemo(() => {
		if (!orderIds) return filtered;
		const byId = new Map(filtered.map((a) => [a.id, a]));
		const ordered = orderIds.map((id) => byId.get(id)).filter(Boolean);
		const remaining = filtered.filter((a) => !orderIds.includes(a.id));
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
		const headers = ["Patient", "Phone", "Service", "Optometrist", "Date", "Time", "Status", "Notes"];
		const rows = filtered.map((a) => [
			a.patientName,
			a.phone ?? "",
			a.service,
			a.optometrist,
			a.date,
			a.time,
			a.status,
			a.notes ?? "",
		]);
		const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
		const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");

		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `appointments-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);

		toast.success(`Exported ${rows.length} appointment${rows.length === 1 ? "" : "s"}`);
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

					{!statusFilter && (
						<>
							<div className="mx-1 hidden h-6 w-px bg-border sm:block" />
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
						</>
					)}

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
						<AddAppointmentDialog />
					</div>
				</div>

				{showAdvanced && (
					<div className="flex flex-wrap items-end gap-4 rounded-lg border bg-muted/20 p-3">
						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Search</Label>
							<div className="relative">
								<IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
								<Input
									placeholder="Patient, phone, service…"
									className="h-8 w-56 pl-8"
									value={filters.search}
									onChange={(e) => setFilter("search", e.target.value)}
									aria-label="Search appointments"
								/>
							</div>
						</div>

						{!serviceFilter && (
							<div className="flex flex-col gap-1.5">
								<Label className="text-xs text-muted-foreground">Service</Label>
								<Select value={filters.service} onValueChange={(v) => setFilter("service", v)}>
									<SelectTrigger className="h-8 w-44" aria-label="Service">
										<SelectValue placeholder="Service" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All services</SelectItem>
										{APPOINTMENT_SERVICES.map((s) => (
											<SelectItem key={s} value={s}>
												{s}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>
						)}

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
						{filtered.length} of {scoped.length} appointment{scoped.length === 1 ? "" : "s"}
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
												No appointments match these filters.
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
							<Label htmlFor="appt-rows-per-page" className="text-sm font-medium">
								Rows per page
							</Label>
							<Select
								value={`${table.state.pagination.pageSize}`}
								onValueChange={(value) => table.setPageSize(Number(value))}
							>
								<SelectTrigger size="sm" className="w-20" id="appt-rows-per-page">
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
		</div>
	);
}
