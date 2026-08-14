// components/inventory/MedicationBatchesTable.jsx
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
  IconAlertTriangle,
  IconBarcode,
  IconBox,
  IconCalendarPlus,
  IconCash,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconCircleCheck,
  IconClock,
  IconDotsVertical,
  IconEdit,
  IconGripVertical,
  IconMapPin,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTrash,
  IconTruck,
  IconX,
  IconEye,
  IconDownload,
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

import { useShop, formatDate } from "@/lib/shop-store";
import { AddMedicationBatchDialog } from "@/components/inventory/add-medication-batch-dialog";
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
import {
  DetailField,
  DetailSection,
  DetailSheet,
  DetailStatCard,
  DetailTag,
  DetailText,
} from "@/components/inventory/detail-sheet";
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

// ============================================
// Constants & Helpers
// ============================================

const STATUS_OPTIONS = [
  { value: "In transit", label: "In transit", icon: IconTruck, color: "blue" },
  { value: "Received", label: "Received", icon: IconCircleCheck, color: "green" },
];

const EXPIRY_OPTIONS = [
  { value: "Good", label: "Good", color: "green" },
  { value: "Expiring soon", label: "Expiring soon", color: "amber" },
  { value: "Expired", label: "Expired", color: "red" },
  { value: "No expiry set", label: "No expiry set", color: "muted" },
];

const getStatusIcon = (status) => {
  const option = STATUS_OPTIONS.find(o => o.value === status);
  return option ? <option.icon className="size-4" /> : <IconClock className="size-4" />;
};

const getStatusColor = (status) => {
  const colors = {
    Received: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    "In transit": "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  };
  return colors[status] || "bg-muted text-muted-foreground border-transparent";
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

const getExpiryStatus = (batch) => {
  if (!batch?.expiryDate) return "No expiry set";

  const today = new Date();
  const expiry = new Date(batch.expiryDate);
  const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) return "Expired";
  if (diffDays <= 30) return "Expiring soon";
  return "Good";
};

const getExpiryColor = (status) => {
  const colors = {
    "Expired": "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    "Expiring soon": "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    "Good": "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    "No expiry set": "bg-muted/50 text-muted-foreground border-muted",
  };
  return colors[status] || colors["No expiry set"];
};

const formatTSh = (value) => {
  if (!value && value !== 0) return "—";
  return `TSh ${Number(value).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

// ============================================
// Medication Timeline
// ============================================
function MedicationTimeline({ batch }) {
  const received = batch.status === "Received";
  const expiryStatus = getExpiryStatus(batch);

  const steps = [
    {
      key: "created",
      label: "Batch created",
      date: batch.createdAt,
      icon: IconCalendarPlus,
      done: Boolean(batch.createdAt),
    },
    {
      key: "updated",
      label: "Last updated",
      date: batch.updatedAt,
      icon: IconRefresh,
      done: Boolean(batch.updatedAt),
    },
    {
      key: "received",
      label: received ? "Received" : "Awaiting receipt",
      date: batch.receivedDate,
      icon: received ? IconCircleCheck : IconTruck,
      done: received,
      pending: !received,
    },
    {
      key: "expiry",
      label: expiryStatus === "Expired" ? "Expired" : expiryStatus === "Expiring soon" ? "Expiring soon" : "Good",
      date: batch.expiryDate,
      icon: IconAlertTriangle,
      done: expiryStatus === "Good",
      warning: expiryStatus !== "Good" && expiryStatus !== "No expiry set",
    },
  ];

  return (
    <div className="flex flex-col">
      {steps.map((step, idx) => {
        const Icon = step.icon;
        const isLast = idx === steps.length - 1;
        return (
          <div key={step.key} className="relative flex gap-3 pb-5 last:pb-0">
            {!isLast && (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[13px] top-7 bottom-0 w-px",
                  step.done ? "bg-emerald-500/40" : step.warning ? "bg-amber-500/40" : "bg-border"
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border",
                step.done
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : step.warning
                  ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : step.pending
                  ? "border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                  : "border-border bg-muted text-muted-foreground"
              )}
            >
              <Icon className="size-3.5" />
            </span>
            <div className="flex flex-1 items-center justify-between gap-3 pt-0.5">
              <span
                className={cn(
                  "text-sm font-medium",
                  !step.done && !step.pending && !step.warning && "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
              <span className="text-xs tabular-nums text-muted-foreground whitespace-nowrap">
                {formatDate(step.date)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ============================================
// Drag Handle Component
// ============================================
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

// ============================================
// Draggable Row Component
// ============================================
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

// ============================================
// Medication Batch Viewer Dialog
// ============================================
function MedicationBatchViewerDialog({ batch, open, onOpenChange }) {
  if (!batch) return null;

  const expiryStatus = getExpiryStatus(batch);
  const stockStatus = getBatchStockStatus(batch.quantity);
  const statusTone =
    batch.status === "Received" ? "green" : batch.status === "In transit" ? "blue" : "muted";
  const expiryTone =
    expiryStatus === "Expired" ? "red" : expiryStatus === "Expiring soon" ? "amber" : "green";
  const stockTone =
    stockStatus === "Out of stock" ? "red" : stockStatus === "Low stock" ? "amber" : "green";

  return (
    <DetailSheet
      open={open}
      onOpenChange={onOpenChange}
      subtitle="Medication Batch"
      title={batch.drugName}
      tags={[
        <DetailTag key="status" tone={statusTone}>
          {batch.status}
        </DetailTag>,
        <DetailTag key="expiry" tone={expiryTone}>
          {expiryStatus}
        </DetailTag>,
        <DetailTag key="stock" tone={stockTone}>
          {stockStatus}
        </DetailTag>,
      ]}
      aside={
        <>
          <DetailStatCard
            icon={<IconBox className="size-3.5" />}
            label="Quantity"
            value={`${batch.quantity ?? 0} ${batch.unit || ""}`}
          />
          <DetailStatCard
            icon={<IconCash className="size-3.5" />}
            label="Selling price (per unit)"
            value={formatTSh(batch.price)}
          />
          <DetailStatCard
            icon={<IconCash className="size-3.5" />}
            label="Cost price (per unit)"
            value={formatTSh(batch.costPrice)}
          />
          <div className="col-span-2 mt-2 rounded-lg border border-border/50 bg-muted/20 p-4">
            <h4 className="mb-3 text-sm font-medium text-muted-foreground flex items-center gap-2">
              <IconClock className="size-4" />
              Timeline
            </h4>
            <MedicationTimeline batch={batch} />
          </div>
        </>
      }
    >
      <DetailSection title="Medication Details">
        <DetailField label="Form" value={batch.form || "—"} />
        <DetailField label="Quantity" value={`${batch.quantity ?? 0} ${batch.unit || ""}`} />
        <DetailField label="Supplier" value={batch.supplier || "—"} />
        <DetailField label="Storage location" value={batch.storageLocation || "Not assigned"} />
      </DetailSection>

      {batch.notes && (
        <DetailSection title="Notes">
          <DetailText value={batch.notes} />
        </DetailSection>
      )}
    </DetailSheet>
  );
}

// ============================================
// Table Columns Builder
// ============================================
function buildColumns({ onView, onUpdateStatus, onDelete }) {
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
    columnHelper.accessor("batchNumber", {
      header: "Batch #",
      cell: ({ row }) => (
        <Button
          variant="link"
          className="h-auto p-0 font-mono text-left font-medium"
          onClick={() => onView(row.original)}
        >
          <IconBarcode className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
          {row.original.batchNumber}
        </Button>
      ),
      enableHiding: false,
    }),
    columnHelper.accessor("drugName", {
      header: "Drug",
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.drugName}</span>
          <span className="text-xs text-muted-foreground">
            {row.original.form || "—"}
          </span>
        </div>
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
    columnHelper.accessor("price", {
      header: "Selling Price",
      cell: ({ row }) => {
        const price = row.original.price;
        const total = price ? Number(price) * Number(row.original.quantity || 0) : 0;
        return (
          <div className="flex flex-col">
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
              {formatTSh(price)}
            </span>
            {total > 0 && (
              <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                Total: {formatTSh(total)}
              </span>
            )}
          </div>
        );
      },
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
      id: "expiry",
      header: "Expiry",
      cell: ({ row }) => {
        const status = getExpiryStatus(row.original);
        return (
          <div className="flex flex-col gap-0.5">
            <span className="text-xs">{formatDate(row.original.expiryDate)}</span>
            <Badge className={cn("w-fit px-1.5 py-0 text-[10px] border", getExpiryColor(status))}>
              {status}
            </Badge>
          </div>
        );
      },
    }),
    columnHelper.display({
      id: "stock",
      header: "Stock",
      cell: ({ row }) => {
        const stockStatus = getBatchStockStatus(row.original.quantity);
        return (
          <Badge className={cn("gap-1 px-2 py-0.5 text-xs border", getBatchStockColor(stockStatus))}>
            {stockStatus}
          </Badge>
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
        const batch = row.original;
        return (
          <div className="flex items-center justify-end gap-1">
            {/* Edit Button */}
            <AddMedicationBatchDialog
              batch={batch}
              trigger={
                <Button variant="outline" size="sm" className="h-7 gap-1 px-2 text-xs">
                  <IconEdit className="size-3.5" />
                  <span>Edit</span>
                </Button>
              }
            />

            {/* More Actions Dropdown */}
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
                <DropdownMenuItem onClick={() => onView(batch)}>
                  <IconEye className="size-3.5 mr-2" />
                  Preview
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <AddMedicationBatchDialog
                    referenceBatch={batch}
                    trigger={
                      <div className="flex items-center gap-2 cursor-pointer">
                        <IconPlus className="size-3.5" />
                        <span>Add medication</span>
                      </div>
                    }
                  />
                </DropdownMenuItem>
                {batch.status !== "Received" && (
                  <DropdownMenuItem onClick={() => onUpdateStatus(batch.id, "Received")}>
                    <IconCircleCheck className="size-3.5 mr-2 text-green-600" />
                    Mark as Received
                  </DropdownMenuItem>
                )}
                {batch.status !== "In transit" && (
                  <DropdownMenuItem onClick={() => onUpdateStatus(batch.id, "In transit")}>
                    <IconTruck className="size-3.5 mr-2 text-blue-600" />
                    Mark as In transit
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => onDelete(batch.id)}>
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

// ============================================
// Main Medication Batches Table Component
// ============================================
export function MedicationBatchesTable() {
  const { batches, updateBatch, removeBatch, loading } = useShop();

  // Filter states
  const [searchQuery, setSearchQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [expiryFilter, setExpiryFilter] = React.useState("all");

  // Table states
  const [rowSelection, setRowSelection] = React.useState({});
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [sorting, setSorting] = React.useState([]);
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });
  const [orderIds, setOrderIds] = React.useState(null);

  // Dialog states
  const [viewingBatch, setViewingBatch] = React.useState(null);
  const [viewOpen, setViewOpen] = React.useState(false);
  const [selectedBatchForAdd, setSelectedBatchForAdd] = React.useState(null);
  const [addToDialogOpen, setAddToDialogOpen] = React.useState(false);

  const selectedCount = Object.keys(rowSelection).length;
  const hasSelection = selectedCount > 0;

  const sortableId = React.useId();
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {})
  );

  // Get medication batches from shop store
  const medicationBatches = React.useMemo(() => {
    return batches.filter(b => b.type === "medication" || b.isMedication);
  }, [batches]);

  // Filter batches
  const filtered = React.useMemo(() => {
    return medicationBatches.filter((batch) => {
      // Search filter
      if (searchQuery) {
        const search = searchQuery.toLowerCase();
        const matchNumber = batch.batchNumber?.toLowerCase().includes(search);
        const matchDrug = batch.drugName?.toLowerCase().includes(search);
        const matchSupplier = batch.supplier?.toLowerCase().includes(search);
        const matchForm = batch.form?.toLowerCase().includes(search);
        if (!matchNumber && !matchDrug && !matchSupplier && !matchForm) return false;
      }

      // Status filter
      if (statusFilter !== "all" && batch.status !== statusFilter) return false;

      // Expiry filter
      if (expiryFilter !== "all") {
        const expiryStatus = getExpiryStatus(batch);
        if (expiryStatus !== expiryFilter) return false;
      }

      return true;
    });
  }, [medicationBatches, searchQuery, statusFilter, expiryFilter]);

  // Status counts for filter pills
  const statusCounts = React.useMemo(() => {
    const counts = { all: filtered.length };
    STATUS_OPTIONS.forEach(opt => {
      counts[opt.value] = medicationBatches.filter(b => b.status === opt.value).length;
    });
    return counts;
  }, [medicationBatches, filtered.length]);

  // Expiry counts for filter pills
  const expiryCounts = React.useMemo(() => {
    const counts = {};
    EXPIRY_OPTIONS.forEach(opt => {
      counts[opt.value] = medicationBatches.filter(b => getExpiryStatus(b) === opt.value).length;
    });
    return counts;
  }, [medicationBatches]);

  const handleDelete = React.useCallback(
    async (id) => {
      const { didSucceed } = await removeBatch(id);
      if (didSucceed) {
        toast.success("Medication batch deleted");
      } else {
        toast.error("Couldn't delete that batch — try again.");
      }
    },
    [removeBatch]
  );

  const handleUpdateStatus = React.useCallback(
    async (id, status) => {
      const { didSucceed } = await updateBatch(id, {
        status,
        receivedDate: status === "Received" ? new Date().toISOString().slice(0, 10) : null,
      });
      if (didSucceed) {
        toast.success(`Batch marked as ${status.toLowerCase()}`);
      } else {
        toast.error("Couldn't update that batch — try again.");
      }
    },
    [updateBatch]
  );

  const handleExportCSV = React.useCallback(() => {
    const exportData = filtered.map(batch => ({
      'Batch Number': batch.batchNumber,
      'Drug Name': batch.drugName,
      'Form': batch.form || '—',
      'Quantity': batch.quantity || 0,
      'Unit': batch.unit || '—',
      'Selling Price': batch.price || 0,
      'Status': batch.status,
      'Expiry': getExpiryStatus(batch),
      'Stock': getBatchStockStatus(batch.quantity),
      'Updated': formatDate(batch.updatedAt),
    }));

    if (exportData.length === 0) {
      toast.error('No data to export');
      return;
    }

    // Create CSV content
    const headers = Object.keys(exportData[0]);
    const csvContent = [
      headers.join(','),
      ...exportData.map(row => headers.map(header => {
        const value = row[header]?.toString() || '';
        // Wrap in quotes if contains comma
        return value.includes(',') ? `"${value}"` : value;
      }).join(','))
    ].join('\n');

    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `medication-batches_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`Exported ${exportData.length} batches`);
  }, [filtered]);

  const columns = React.useMemo(
    () =>
      buildColumns({
        onView: (batch) => {
          setViewingBatch(batch);
          setViewOpen(true);
        },
        onUpdateStatus: handleUpdateStatus,
        onDelete: handleDelete,
      }),
    [handleUpdateStatus, handleDelete]
  );

  // Drag reordering is local, session-only
  const data = React.useMemo(() => {
    if (!orderIds) return filtered;
    const byId = new Map(filtered.map((b) => [b.id, b]));
    const ordered = orderIds.map((id) => byId.get(id)).filter(Boolean);
    const remaining = filtered.filter((b) => !orderIds.includes(b.id));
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

  function handleDragEnd(event) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      const oldIndex = dataIds.indexOf(active.id);
      const newIndex = dataIds.indexOf(over.id);
      setOrderIds(arrayMove(dataIds, oldIndex, newIndex));
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Modern filter bar */}
      <div className="flex flex-col gap-3 px-4 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search drug, batch, supplier..."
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

          {/* Status filter pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => setStatusFilter("all")}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
                statusFilter === "all"
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/50"
              )}
            >
              All
              <span className="text-xs text-muted-foreground">{statusCounts.all}</span>
            </button>
            {STATUS_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const isActive = statusFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => setStatusFilter(isActive ? "all" : opt.value)}
                  className={cn(
                    "flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
                    isActive
                      ? `bg-${opt.color}-500/10 text-${opt.color}-600 dark:text-${opt.color}-400`
                      : "text-muted-foreground hover:bg-muted/50"
                  )}
                >
                  <Icon className="size-3.5" />
                  {opt.label}
                  <span className="text-xs text-muted-foreground">{statusCounts[opt.value]}</span>
                </button>
              );
            })}
          </div>

          {/* Expiry filter pills */}
          <div className="flex flex-wrap items-center gap-1.5 border-l border-border/50 pl-3">
            {EXPIRY_OPTIONS.map((opt) => {
              const isActive = expiryFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => setExpiryFilter(isActive ? "all" : opt.value)}
                  className={cn(
                    "flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
                    isActive
                      ? `bg-${opt.color}-500/10 text-${opt.color}-600 dark:text-${opt.color}-400`
                      : "text-muted-foreground hover:bg-muted/50"
                  )}
                >
                  <IconAlertTriangle className="size-3.5" />
                  {opt.label}
                  <span className="text-xs text-muted-foreground">{expiryCounts[opt.value] || 0}</span>
                </button>
              );
            })}
          </div>

          {/* Action buttons */}
          <div className="ml-auto flex items-center gap-2">
            {hasSelection && (
              <div className="flex items-center gap-2 border-l border-border/50 pl-2">
                <span className="text-sm text-muted-foreground">
                  {selectedCount} selected
                </span>
                <Select value={selectedBatchForAdd || ""} onValueChange={setSelectedBatchForAdd}>
                  <SelectTrigger size="sm" className="w-40 h-9">
                    <SelectValue placeholder="Select batch..." />
                  </SelectTrigger>
                  <SelectContent>
                    {medicationBatches.map((batch) => (
                      <SelectItem key={batch.id} value={batch.id}>
                        {batch.batchNumber} · {batch.drugName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  size="sm"
                  className="h-9 gap-1.5 px-3"
                  disabled={!selectedBatchForAdd}
                  onClick={() => setAddToDialogOpen(true)}
                >
                  <IconPlus className="size-4" />
                  Add to batch
                </Button>
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              className="h-9 gap-1.5 px-3"
              onClick={handleExportCSV}
            >
              <IconDownload className="size-4" />
              Export
            </Button>
            <AddMedicationBatchDialog
              trigger={
                <Button size="sm" className="h-9 gap-1.5 px-3">
                  <IconPlus className="size-4" />
                  New batch
                </Button>
              }
            />
          </div>
        </div>

        {/* Active filters indicator */}
        {(statusFilter !== "all" || expiryFilter !== "all" || searchQuery) && (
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
            {statusFilter !== "all" && (
              <Badge variant="secondary" className="h-6 gap-1 text-xs">
                Status: {statusFilter}
                <button onClick={() => setStatusFilter("all")} className="hover:text-destructive">
                  <IconX className="size-3" />
                </button>
              </Badge>
            )}
            {expiryFilter !== "all" && (
              <Badge variant="secondary" className="h-6 gap-1 text-xs">
                Expiry: {expiryFilter}
                <button onClick={() => setExpiryFilter("all")} className="hover:text-destructive">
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
                setStatusFilter("all");
                setExpiryFilter("all");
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
          <div className="min-w-[1000px]">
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
                        {loading
                          ? "Loading medication batches..."
                          : "No medication batches found. Create one to get started."}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </DndContext>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-1">
          <div className="hidden text-sm text-muted-foreground lg:block">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} selected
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
                className="hidden size-7 p-0 lg:flex"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                <IconChevronsLeft className="size-3.5" />
              </Button>
              <Button
                variant="outline"
                className="size-7 p-0"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <IconChevronLeft className="size-3.5" />
              </Button>
              <Button
                variant="outline"
                className="size-7 p-0"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <IconChevronRight className="size-3.5" />
              </Button>
              <Button
                variant="outline"
                className="hidden size-7 p-0 lg:flex"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                <IconChevronsRight className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Batch Viewer Dialog */}
      <MedicationBatchViewerDialog
        batch={viewingBatch}
        open={viewOpen}
        onOpenChange={setViewOpen}
      />
    </div>
  );
}
