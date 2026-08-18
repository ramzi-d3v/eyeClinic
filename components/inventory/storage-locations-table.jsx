// components/inventory/StorageLocationsTable.jsx
"use client";

import * as React from "react";
import {
  IconBox,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconDotsVertical,
  IconDownload,
  IconMapPin,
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

import { useStorageLocations, locationLabel } from "@/lib/storage-locations-store";
import { useInventory } from "@/lib/inventory-store";
import { AddLocationDialog } from "@/components/inventory/add-location-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  DetailEmpty,
  DetailField,
  DetailList,
  DetailListRow,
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

// Format date helper
const formatDate = (value) => {
  if (!value) return "N/A";
  if (typeof value === "string") return value.slice(0, 10);
  const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toISOString().slice(0, 10);
};

function occupancyStage(batchCount) {
  if (batchCount <= 0) return "Empty";
  if (batchCount <= 2) return "In use";
  return "At capacity";
}

const STAGE_OPTIONS = ["Empty", "In use", "At capacity"];

/**
 * LocationViewerDialog
 * Read-only detail view — which batches currently sit on this shelf, and the
 * room/shelf/notes it was registered with.
 */
function LocationViewerDialog({ location, batches, open, onOpenChange }) {
  if (!location) return null;

  const locationBatches = batches.filter((b) => b.storageLocationId === location.id);
  const totalUnits = locationBatches.reduce((sum, b) => sum + (Number(b.quantity) || 0), 0);
  const stage = occupancyStage(locationBatches.length);

  const statusTone = stage === "Empty" ? "muted" : stage === "In use" ? "blue" : "amber";

  return (
    <DetailSheet
      open={open}
      onOpenChange={onOpenChange}
      subtitle="Storage location"
      title={locationLabel(location)}
      tags={[
        <DetailTag key="stage" tone={statusTone}>
          {stage}
        </DetailTag>,
      ]}
      aside={[
        <DetailStatCard
          key="batches"
          icon={<IconMapPin className="size-3.5" />}
          label="Batches stored"
          value={locationBatches.length}
        />,
        <DetailStatCard
          key="units"
          icon={<IconBox className="size-3.5" />}
          label="Units stored"
          value={totalUnits.toLocaleString()}
        />,
      ]}
    >
      <DetailSection title="Location">
        <DetailField label="Room" value={location.room} />
        <DetailField label="Shelf" value={location.shelf} />
        <DetailField label="Registered" value={formatDate(location.createdAt)} />
      </DetailSection>

      <DetailSection title={`Batches at this location (${locationBatches.length})`}>
        {locationBatches.length ? (
          <DetailList>
            {locationBatches.map((batch) => (
              <DetailListRow
                key={batch.id}
                title={`${batch.batchNumber} · ${batch.category || "Glasses"}`}
                meta={batch.status}
              />
            ))}
          </DetailList>
        ) : (
          <DetailEmpty>No batches assigned to this location yet.</DetailEmpty>
        )}
      </DetailSection>

      {location.notes && (
        <DetailSection title="Notes">
          <DetailText value={location.notes} />
        </DetailSection>
      )}
    </DetailSheet>
  );
}

function buildColumns({ batches, onView, onDelete }) {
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
    columnHelper.accessor("room", {
      header: "Room",
      cell: ({ row }) => (
        <Button
          variant="link"
          className="h-auto p-0 text-left font-medium"
          onClick={() => onView(row.original)}
        >
          <IconMapPin className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
          {row.original.room}
        </Button>
      ),
      enableHiding: false,
    }),
    columnHelper.accessor("shelf", {
      header: "Shelf",
      cell: ({ row }) => (
        <Badge variant="outline" className="px-1.5 font-mono text-muted-foreground">
          {row.original.shelf}
        </Badge>
      ),
    }),
    columnHelper.display({
      id: "batches",
      header: () => <div className="w-full text-right">Batches</div>,
      cell: ({ row }) => {
        const locationBatches = batches.filter((b) => b.storageLocationId === row.original.id);
        return (
          <div className="text-right tabular-nums">
            {locationBatches.length} batch{locationBatches.length === 1 ? "" : "es"}
          </div>
        );
      },
    }),
    columnHelper.display({
      id: "status",
      header: "Status",
      cell: ({ row }) => {
        const locationBatches = batches.filter((b) => b.storageLocationId === row.original.id);
        const stage = occupancyStage(locationBatches.length);
        return (
          <Badge
            className={
              stage === "Empty"
                ? "bg-muted text-muted-foreground"
                : stage === "In use"
                ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }
          >
            {stage}
          </Badge>
        );
      },
    }),
    columnHelper.display({
      id: "notes",
      header: "Notes",
      cell: ({ row }) => (
        <span className="truncate text-xs text-muted-foreground">{row.original.notes || "—"}</span>
      ),
    }),
    columnHelper.display({
      id: "registered",
      header: "Registered",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{formatDate(row.original.createdAt)}</span>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const location = row.original;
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
                <DropdownMenuItem onClick={() => onView(location)}>View</DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onClick={() => onDelete(location.id)}>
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

export function StorageLocationsTable() {
  const { locations, loading, removeLocation } = useStorageLocations();
  const { batches } = useInventory();
  const [search, setSearch] = React.useState("");
  const [stageFilter, setStageFilter] = React.useState("all");
  const [rowSelection, setRowSelection] = React.useState({});
  const [columnVisibility, setColumnVisibility] = React.useState({});
  const [columnFilters, setColumnFilters] = React.useState([]);
  const [sorting, setSorting] = React.useState([]);
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });
  const [viewingLocation, setViewingLocation] = React.useState(null);
  const [viewOpen, setViewOpen] = React.useState(false);

  const handleDelete = React.useCallback(
    async (id) => {
      const hasBatches = batches.some((b) => b.storageLocationId === id);
      if (hasBatches) {
        toast.error("Reassign this location's batches before deleting it.");
        return;
      }
      const { didSucceed } = await removeLocation(id);
      if (didSucceed) {
        toast.info("Storage location deleted");
      } else {
        toast.error("Couldn't delete that location — try again.");
      }
    },
    [batches, removeLocation]
  );

  const columns = React.useMemo(
    () =>
      buildColumns({
        batches,
        onView: (location) => {
          setViewingLocation(location);
          setViewOpen(true);
        },
        onDelete: handleDelete,
      }),
    [batches, handleDelete]
  );

  // Everything except stage, so the stage pills show accurate counts for
  // what clicking each one would return — same approach as the Items table.
  const searched = React.useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return locations;
    return locations.filter((l) =>
      [l.room, l.shelf, l.notes].filter(Boolean).join(" ").toLowerCase().includes(needle)
    );
  }, [locations, search]);

  const stageCounts = React.useMemo(() => {
    const counts = { all: searched.length, Empty: 0, "In use": 0, "At capacity": 0 };
    searched.forEach((l) => {
      const batchCount = batches.filter((b) => b.storageLocationId === l.id).length;
      const stage = occupancyStage(batchCount);
      counts[stage] += 1;
    });
    return counts;
  }, [searched, batches]);

  const filtered = React.useMemo(() => {
    if (stageFilter === "all") return searched;
    return searched.filter((l) => {
      const batchCount = batches.filter((b) => b.storageLocationId === l.id).length;
      return occupancyStage(batchCount) === stageFilter;
    });
  }, [searched, batches, stageFilter]);

  const activeChips = React.useMemo(() => {
    const chips = [];
    if (search) chips.push({ key: "search", label: `"${search}"`, onRemove: () => setSearch("") });
    if (stageFilter !== "all")
      chips.push({ key: "stage", label: stageFilter, onRemove: () => setStageFilter("all") });
    return chips;
  }, [search, stageFilter]);

  const handleExport = React.useCallback(() => {
    if (!filtered.length) {
      toast.error("No data to export");
      return;
    }
    const headers = ["Room", "Shelf", "Batches", "Status", "Notes", "Registered"];
    const rows = filtered.map((l) => {
      const batchCount = batches.filter((b) => b.storageLocationId === l.id).length;
      return [l.room, l.shelf, batchCount, occupancyStage(batchCount), l.notes || "", formatDate(l.createdAt)];
    });
    const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [headers, ...rows].map((row) => row.map(escape).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `storage-locations-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${rows.length} location${rows.length === 1 ? "" : "s"}`);
  }, [filtered, batches]);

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
      {/* Filter bar — same shape as the Items table: search + status pills + export */}
      <div className="flex flex-col gap-3 px-4 lg:px-6">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search room, shelf, notes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 pl-9 pr-8 bg-background/60 border-border/50"
              aria-label="Search storage locations"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <IconX className="size-3.5" />
                <span className="sr-only">Clear search</span>
              </button>
            )}
          </div>

          {/* Stage filter pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStageFilter("all")}
              className={cn(
                "flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors",
                stageFilter === "all" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50"
              )}
            >
              All
              <span className="text-xs text-muted-foreground">{stageCounts.all}</span>
            </button>
            {STAGE_OPTIONS.map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(stageFilter === stage ? "all" : stage)}
                className={cn(
                  "flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors",
                  stageFilter === stage ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted/50"
                )}
              >
                {stage}
                <span className="text-xs text-muted-foreground">{stageCounts[stage]}</span>
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-9 gap-1.5" onClick={handleExport} disabled={!filtered.length}>
              <IconDownload className="size-3.5" />
              Export
            </Button>
            <AddLocationDialog />
          </div>
        </div>

        {/* Active filters */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm text-muted-foreground">
              {filtered.length} of {locations.length} location{locations.length === 1 ? "" : "s"}
            </span>
            {activeChips.map((chip) => (
              <Badge key={chip.key} variant="secondary" className="h-6 gap-1 bg-background/80 pr-1 pl-2 backdrop-blur-sm">
                {chip.label}
                <button
                  type="button"
                  className="rounded-full p-0.5 hover:bg-foreground/10 hover:text-destructive"
                  onClick={chip.onRemove}
                >
                  <IconX className="size-3" />
                  <span className="sr-only">Remove filter</span>
                </button>
              </Badge>
            ))}
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={() => {
                setSearch("");
                setStageFilter("all");
              }}
            >
              Clear all
            </Button>
          </div>
        )}
      </div>

      <div className="relative flex flex-col gap-4 overflow-auto px-4 pt-4 lg:px-6">
        <div className="overflow-x-auto rounded-lg border border-border/50 bg-background/40 backdrop-blur-sm">
          <div className="min-w-[800px]">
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
                        ? "Loading storage locations…"
                        : "No storage locations yet — register one to get started."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-4">
        <div className="hidden text-sm text-muted-foreground lg:block">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} selected
        </div>
        <div className="flex w-full items-center gap-4 sm:w-auto sm:justify-end">
          <div className="hidden items-center gap-2 lg:flex">
            <Label htmlFor="locations-rows-per-page" className="text-sm font-medium">
              Rows
            </Label>
            <Select
              value={`${table.state.pagination.pageSize}`}
              onValueChange={(value) => table.setPageSize(Number(value))}
            >
              <SelectTrigger size="sm" className="w-20" id="locations-rows-per-page">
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

      <LocationViewerDialog
        location={viewingLocation}
        batches={batches}
        open={viewOpen}
        onOpenChange={setViewOpen}
      />
    </div>
  );
}