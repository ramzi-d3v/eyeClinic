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
	IconChevronLeft,
	IconChevronRight,
	IconChevronsLeft,
	IconChevronsRight,
	IconDotsVertical,
	IconDownload,
	IconEdit,
	IconGripVertical,
	IconMail,
	IconPhone,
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
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const STATUS_OPTIONS = [
	{ value: "Active", label: "Active" },
	{ value: "On Leave", label: "On Leave" },
	{ value: "Inactive", label: "Inactive" },
];

const SORT_OPTIONS = [
	{ value: "name-asc", label: "Name (A–Z)", sort: [{ id: "name", desc: false }] },
	{ value: "name-desc", label: "Name (Z–A)", sort: [{ id: "name", desc: true }] },
	{ value: "role-asc", label: "Role (A–Z)", sort: [{ id: "role", desc: false }] },
	{ value: "status-asc", label: "Status (A–Z)", sort: [{ id: "status", desc: false }] },
];

const DEFAULT_FILTERS = {
	search: "",
	status: "all",
	role: "all",
};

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
			className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80 hover:bg-muted/30 transition-colors"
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

function AddDoctorDialog() {
	const { addDoctor } = useServices();
	const [open, setOpen] = React.useState(false);
	const [isSubmitting, setIsSubmitting] = React.useState(false);
	const [selectedDays, setSelectedDays] = React.useState(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);
	const [role, setRole] = React.useState("Optometrist (OD)");
	const [status, setStatus] = React.useState("Active");

	function toggleDay(day) {
		setSelectedDays((prev) =>
			prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
		);
	}

	async function handleSubmit(e) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const get = (k, fallback = "") => form.get(k) || fallback;

		setIsSubmitting(true);
		try {
			const { didSucceed } = await addDoctor({
				name: get("name", "Dr. Doctor"),
				role: role,
				specialty: get("specialty", "General Optometry"),
				licenseNumber: get("licenseNumber", ""),
				email: get("email", ""),
				phone: get("phone", ""),
				room: get("room", "Exam Room 1"),
				availableDays: selectedDays,
				status: status,
				notes: get("notes", ""),
			});

			if (didSucceed) {
				toast.success(`${get("name", "Doctor")} added to directory`);
				setOpen(false);
			} else {
				toast.error("Failed to add doctor. Please try again.");
			}
		} catch (error) {
			console.error("Error adding doctor:", error);
			toast.error("An unexpected error occurred.");
		} finally {
			setIsSubmitting(false);
		}
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger
				render={
					<Button size="sm" className="h-9 gap-1.5 px-3">
						<IconPlus className="size-4" />
						<span className="hidden lg:inline">Add doctor</span>
					</Button>
				}
			/>
			<DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg">
				<DialogHeader className="gap-1 px-6 pt-6">
					<DialogTitle className="flex items-center gap-2">
						<IconStethoscope className="size-5 text-primary" />
						New doctor record
					</DialogTitle>
					<DialogDescription>Basic details and practice credentials.</DialogDescription>
				</DialogHeader>
				<ScrollArea className="flex-1 px-6">
					<form id="doctor-form" onSubmit={handleSubmit} className="flex flex-col gap-4 py-4">
						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="name">Full name *</Label>
								<Input id="name" name="name" placeholder="Dr. Alicia Ferrer" required />
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="role">Role / Credentials *</Label>
								<Select value={role} onValueChange={setRole}>
									<SelectTrigger id="role" className="w-full">
										<SelectValue placeholder="Select role" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="Optometrist (OD)">Optometrist (OD)</SelectItem>
										<SelectItem value="Ophthalmologist (MD)">Ophthalmologist (MD)</SelectItem>
										<SelectItem value="Ophthalmic Surgeon (MD)">Ophthalmic Surgeon (MD)</SelectItem>
										<SelectItem value="Optical Specialist">Optical Specialist</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="specialty">Specialty *</Label>
								<Input
									id="specialty"
									name="specialty"
									placeholder="Pediatric Vision, Cataracts..."
									required
								/>
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="licenseNumber">License #</Label>
								<Input id="licenseNumber" name="licenseNumber" placeholder="OD-84920" />
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="phone">Phone</Label>
								<Input id="phone" name="phone" placeholder="340-555-0142" />
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="email">Email</Label>
								<Input id="email" name="email" type="email" placeholder="doctor@stthomas.clinic" />
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="room">Room / Suite</Label>
								<Input id="room" name="room" placeholder="Exam Room 1" />
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="status">Status</Label>
								<Select value={status} onValueChange={setStatus}>
									<SelectTrigger id="status" className="w-full">
										<SelectValue placeholder="Select status" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="Active">Active</SelectItem>
										<SelectItem value="On Leave">On Leave</SelectItem>
										<SelectItem value="Inactive">Inactive</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="rounded-lg border p-3">
							<p className="mb-2.5 text-xs font-medium text-muted-foreground">Available clinic days</p>
							<div className="grid grid-cols-3 gap-2">
								{DAYS_OF_WEEK.map((day) => (
									<label
										key={day}
										className={cn(
											"flex items-center gap-2 rounded-md border p-1.5 text-xs cursor-pointer transition-colors",
											selectedDays.includes(day)
												? "border-primary/40 bg-primary/5 text-primary font-medium"
												: "border-border text-muted-foreground hover:bg-muted/50"
										)}
									>
										<Checkbox
											checked={selectedDays.includes(day)}
											onCheckedChange={() => toggleDay(day)}
										/>
										<span>{day.slice(0, 3)}</span>
									</label>
								))}
							</div>
						</div>

						<div className="flex flex-col gap-3">
							<Label htmlFor="notes">Clinical notes / Bio</Label>
							<Textarea id="notes" name="notes" placeholder="Optional notes or background" rows={3} />
						</div>
					</form>
				</ScrollArea>
				<DialogFooter className="bg-transparent px-6 pb-8">
					<DialogClose render={<Button variant="outline">Cancel</Button>} />
					<Button type="submit" form="doctor-form" disabled={isSubmitting}>
						Save doctor
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function EditDoctorDialog({ doctor, open, onOpenChange }) {
	const { updateDoctor } = useServices();
	const [isSubmitting, setIsSubmitting] = React.useState(false);
	const [role, setRole] = React.useState(doctor?.role || "Optometrist (OD)");
	const [status, setStatus] = React.useState(doctor?.status || "Active");
	const [selectedDays, setSelectedDays] = React.useState(doctor?.availableDays || DAYS_OF_WEEK.slice(0, 5));

	React.useEffect(() => {
		if (doctor) {
			setRole(doctor.role || "Optometrist (OD)");
			setStatus(doctor.status || "Active");
			setSelectedDays(doctor.availableDays || DAYS_OF_WEEK.slice(0, 5));
		}
	}, [doctor]);

	function toggleDay(day) {
		setSelectedDays((prev) =>
			prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
		);
	}

	async function handleSubmit(e) {
		e.preventDefault();
		const form = new FormData(e.currentTarget);
		const get = (k, fallback = "") => form.get(k) || fallback;

		setIsSubmitting(true);
		try {
			await updateDoctor(doctor.id, {
				name: get("name", doctor.name),
				role,
				specialty: get("specialty", doctor.specialty),
				licenseNumber: get("licenseNumber", doctor.licenseNumber || ""),
				email: get("email", doctor.email || ""),
				phone: get("phone", doctor.phone || ""),
				room: get("room", doctor.room || ""),
				availableDays: selectedDays,
				status,
				notes: get("notes", doctor.notes || ""),
			});
			toast.success("Doctor record updated");
			onOpenChange(false);
		} catch (error) {
			console.error("Error updating doctor:", error);
			toast.error("Failed to update doctor.");
		} finally {
			setIsSubmitting(false);
		}
	}

	if (!doctor) return null;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg">
				<DialogHeader className="gap-1 px-6 pt-6">
					<DialogTitle className="flex items-center gap-2">
						<IconStethoscope className="size-5 text-primary" />
						Edit doctor record
					</DialogTitle>
					<DialogDescription>Update credentials, specialty, or schedule details.</DialogDescription>
				</DialogHeader>
				<ScrollArea className="flex-1 px-6">
					<form id="edit-doctor-form" onSubmit={handleSubmit} className="flex flex-col gap-4 py-4">
						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="edit-name">Full name *</Label>
								<Input id="edit-name" name="name" defaultValue={doctor.name} required />
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="edit-role">Role / Credentials *</Label>
								<Select value={role} onValueChange={setRole}>
									<SelectTrigger id="edit-role" className="w-full">
										<SelectValue placeholder="Select role" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="Optometrist (OD)">Optometrist (OD)</SelectItem>
										<SelectItem value="Ophthalmologist (MD)">Ophthalmologist (MD)</SelectItem>
										<SelectItem value="Ophthalmic Surgeon (MD)">Ophthalmic Surgeon (MD)</SelectItem>
										<SelectItem value="Optical Specialist">Optical Specialist</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="edit-specialty">Specialty *</Label>
								<Input
									id="edit-specialty"
									name="specialty"
									defaultValue={doctor.specialty}
									required
								/>
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="edit-licenseNumber">License #</Label>
								<Input id="edit-licenseNumber" name="licenseNumber" defaultValue={doctor.licenseNumber} />
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="edit-phone">Phone</Label>
								<Input id="edit-phone" name="phone" defaultValue={doctor.phone} />
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="edit-email">Email</Label>
								<Input id="edit-email" name="email" type="email" defaultValue={doctor.email} />
							</div>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="edit-room">Room / Suite</Label>
								<Input id="edit-room" name="room" defaultValue={doctor.room} />
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="edit-status">Status</Label>
								<Select value={status} onValueChange={setStatus}>
									<SelectTrigger id="edit-status" className="w-full">
										<SelectValue placeholder="Select status" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="Active">Active</SelectItem>
										<SelectItem value="On Leave">On Leave</SelectItem>
										<SelectItem value="Inactive">Inactive</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="rounded-lg border p-3">
							<p className="mb-2.5 text-xs font-medium text-muted-foreground">Available clinic days</p>
							<div className="grid grid-cols-3 gap-2">
								{DAYS_OF_WEEK.map((day) => (
									<label
										key={day}
										className={cn(
											"flex items-center gap-2 rounded-md border p-1.5 text-xs cursor-pointer transition-colors",
											selectedDays.includes(day)
												? "border-primary/40 bg-primary/5 text-primary font-medium"
												: "border-border text-muted-foreground hover:bg-muted/50"
										)}
									>
										<Checkbox
											checked={selectedDays.includes(day)}
											onCheckedChange={() => toggleDay(day)}
										/>
										<span>{day.slice(0, 3)}</span>
									</label>
								))}
							</div>
						</div>

						<div className="flex flex-col gap-3">
							<Label htmlFor="edit-notes">Clinical notes / Bio</Label>
							<Textarea
								id="edit-notes"
								name="notes"
								defaultValue={doctor.notes}
								rows={3}
							/>
						</div>
					</form>
				</ScrollArea>
				<DialogFooter className="bg-transparent px-6 pb-8">
					<Button variant="outline" onClick={() => onOpenChange(false)}>
						Cancel
					</Button>
					<Button type="submit" form="edit-doctor-form" disabled={isSubmitting}>
						Update doctor
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

function buildColumns({ onDelete, onEdit }) {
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
			header: "Doctor / Specialist",
			cell: ({ row }) => (
				<span className="flex flex-col">
					<span className="font-medium text-foreground">{row.original.name}</span>
					<span className="text-xs text-muted-foreground">{row.original.phone || row.original.email || "—"}</span>
				</span>
			),
			enableHiding: false,
		}),
		columnHelper.accessor("role", {
			header: "Role & License",
			cell: ({ row }) => {
				const doc = row.original;
				return (
					<span className="flex flex-col">
						<span className="text-sm font-medium text-foreground">{doc.role}</span>
						{doc.licenseNumber && (
							<span className="font-mono text-xs text-muted-foreground">{doc.licenseNumber}</span>
						)}
					</span>
				);
			},
		}),
		columnHelper.accessor("specialty", {
			header: "Specialty",
			cell: ({ row }) => <span className="text-muted-foreground text-sm">{row.original.specialty || "—"}</span>,
		}),
		columnHelper.accessor("room", {
			header: "Room",
			cell: ({ row }) => <span className="text-muted-foreground text-sm">{row.original.room || "—"}</span>,
		}),
		columnHelper.accessor("availableDays", {
			header: "Clinic days",
			cell: ({ row }) => {
				const days = row.original.availableDays || [];
				return (
					<div className="flex flex-wrap gap-1 max-w-[180px]">
						{days.map((d) => (
							<span
								key={d}
								className="rounded bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground"
							>
								{d.slice(0, 3)}
							</span>
						))}
					</div>
				);
			},
		}),
		columnHelper.accessor("status", {
			header: "Status",
			cell: ({ row }) => {
				const s = row.original.status || "Active";
				const isActive = s.toLowerCase() === "active";
				return (
					<Badge
						variant="outline"
						className={cn(
							"px-2 py-0.5 text-xs",
							isActive
								? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
								: "border-amber-500/30 text-amber-600 dark:text-amber-400"
						)}
					>
						{s}
					</Badge>
				);
			},
		}),
		columnHelper.display({
			id: "actions",
			header: () => <div className="text-right">Actions</div>,
			cell: ({ row }) => {
				const doc = row.original;
				return (
					<div className="flex items-center justify-end">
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
								<DropdownMenuItem onClick={() => onEdit(doc)}>
									<IconEdit className="size-4 mr-2" />
									Edit
								</DropdownMenuItem>
								{doc.email && (
									<DropdownMenuItem
										onClick={() => {
											navigator.clipboard.writeText(doc.email);
											toast.success("Email copied to clipboard");
										}}
									>
										<IconMail className="size-4 mr-2" />
										Copy email
									</DropdownMenuItem>
								)}
								<DropdownMenuSeparator />
								<DropdownMenuItem variant="destructive" onClick={() => onDelete(doc)}>
									<IconTrash className="size-4 mr-2" />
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
 * DoctorsTable
 * Built exactly on the RecordsTable architecture: search + advanced filters +
 * status pills + sort + pagination + drag reorder + CSV export.
 */
export function DoctorsTable() {
	const { doctors = [], removeDoctor } = useServices();

	const [rowSelection, setRowSelection] = React.useState({});
	const [columnVisibility, setColumnVisibility] = React.useState({});
	const [columnFilters, setColumnFilters] = React.useState([]);
	const [sorting, setSorting] = React.useState(SORT_OPTIONS[0].sort);
	const [sortValue, setSortValue] = React.useState(SORT_OPTIONS[0].value);
	const [filters, setFilters] = React.useState(DEFAULT_FILTERS);
	const [showAdvanced, setShowAdvanced] = React.useState(false);
	const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });
	const [orderIds, setOrderIds] = React.useState(null);
	const [editingDoctor, setEditingDoctor] = React.useState(null);
	const [editOpen, setEditOpen] = React.useState(false);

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

	const handleDelete = React.useCallback(
		(doc) => {
			removeDoctor(doc.id);
			toast.info(`${doc.name} removed from directory`);
		},
		[removeDoctor]
	);

	const handleEdit = React.useCallback((doc) => {
		setEditingDoctor(doc);
		setEditOpen(true);
	}, []);

	const columns = React.useMemo(
		() => buildColumns({ onDelete: handleDelete, onEdit: handleEdit }),
		[handleDelete, handleEdit]
	);

	const baseFiltered = React.useMemo(() => {
		const needle = filters.search.trim().toLowerCase();

		return doctors.filter((d) => {
			if (needle) {
				const haystack = [d.name, d.role, d.specialty, d.email, d.phone, d.room, d.licenseNumber]
					.filter(Boolean)
					.join(" ")
					.toLowerCase();
				if (!haystack.includes(needle)) return false;
			}
			return true;
		});
	}, [doctors, filters.search]);

	const statusCounts = React.useMemo(() => {
		const counts = { all: baseFiltered.length, Active: 0, "On Leave": 0, Inactive: 0 };
		for (const d of baseFiltered) {
			const s = d.status || "Active";
			if (counts[s] !== undefined) counts[s] += 1;
		}
		return counts;
	}, [baseFiltered]);

	const filtered = React.useMemo(() => {
		if (filters.status === "all") return baseFiltered;
		return baseFiltered.filter((d) => (d.status || "Active").toLowerCase() === filters.status.toLowerCase());
	}, [baseFiltered, filters.status]);

	const activeChips = React.useMemo(() => {
		const chips = [];
		if (filters.search)
			chips.push({ key: "search", label: `"${filters.search}"`, reset: "", icon: IconSearch });
		return chips;
	}, [filters]);

	const data = React.useMemo(() => {
		if (!orderIds) return filtered;
		const byId = new Map(filtered.map((d) => [d.id, d]));
		const ordered = orderIds.map((id) => byId.get(id)).filter(Boolean);
		const remaining = filtered.filter((d) => !orderIds.includes(d.id));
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
		const headers = ["Doctor", "Role", "Specialty", "License", "Phone", "Email", "Room", "Days", "Status", "Notes"];
		const rows = filtered.map((d) => [
			d.name,
			d.role ?? "",
			d.specialty ?? "",
			d.licenseNumber ?? "",
			d.phone ?? "",
			d.email ?? "",
			d.room ?? "",
			(d.availableDays || []).join("; "),
			d.status ?? "Active",
			d.notes ?? "",
		]);
		const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
		const csv = [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n");

		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = `doctors-directory-${new Date().toISOString().slice(0, 10)}.csv`;
		link.click();
		URL.revokeObjectURL(url);

		toast.success(`Exported ${rows.length} doctor record${rows.length === 1 ? "" : "s"}`);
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
								{statusCounts[o.value] || 0}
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
						<AddDoctorDialog />
					</div>
				</div>

				{showAdvanced && (
					<div className="flex flex-wrap items-end gap-4 rounded-lg border bg-muted/20 p-3">
						<div className="flex flex-col gap-1.5">
							<Label className="text-xs text-muted-foreground">Search</Label>
							<div className="relative">
								<IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
								<Input
									placeholder="Name, specialty, license…"
									className="h-8 w-56 pl-8"
									value={filters.search}
									onChange={(e) => setFilter("search", e.target.value)}
									aria-label="Search doctors"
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
						{filtered.length} of {doctors.length} doctor{doctors.length === 1 ? "" : "s"}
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
												No doctor records match these filters.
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
							<Label htmlFor="doctors-rows-per-page" className="text-sm font-medium">
								Rows per page
							</Label>
							<Select
								value={`${table.state.pagination.pageSize}`}
								onValueChange={(value) => table.setPageSize(Number(value))}
							>
								<SelectTrigger size="sm" className="w-20" id="doctors-rows-per-page">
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

			{/* Edit Doctor Dialog */}
			{editingDoctor && (
				<EditDoctorDialog
					doctor={editingDoctor}
					open={editOpen}
					onOpenChange={(open) => {
						setEditOpen(open);
						if (!open) setEditingDoctor(null);
					}}
				/>
			)}
		</div>
	);
}
