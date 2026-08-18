"use client";

// Admin-only user access table — lists every account in the Firestore
// `users` collection and lets an admin flip `isAdmin` (Switch) and
// `isActive` (Checkbox, i.e. approved/ready to sign in) per row. Writes go
// straight to Firestore; local state only updates after a write succeeds,
// same pattern as the other *-store.jsx files in this app. Search, status/
// role filters, and pagination follow the same conventions as the
// inventory tables (e.g. GlassesTable) — plain useState, no server round
// trip, since the whole users collection is already in memory.

import * as React from "react";
import { toast } from "sonner";
import {
	IconChevronLeft,
	IconChevronRight,
	IconChevronsLeft,
	IconChevronsRight,
	IconSearch,
	IconShieldCheck,
	IconUsers,
	IconX,
} from "@tabler/icons-react";
import { Loader2Icon } from "lucide-react";

import { fetchDocuments, updateDocument } from "@/firebase/databaseOperations";
import { useAuth } from "@/context/auth-context";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const USERS_COLLECTION = "users";

const STATUS_OPTIONS = [
	{ value: "active", label: "Active" },
	{ value: "pending", label: "Pending approval" },
];

const ROLE_OPTIONS = [
	{ value: "admin", label: "Admin" },
	{ value: "staff", label: "Staff" },
];

const DEFAULT_FILTERS = {
	search: "",
	status: "all",
	role: "all",
};

function formatJoined(value) {
	if (!value) return "—";
	const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
	return Number.isNaN(date.getTime())
		? "—"
		: date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function UserAccessTable() {
	const { authUser } = useAuth();
	const [users, setUsers] = React.useState([]);
	const [loading, setLoading] = React.useState(true);
	const [savingId, setSavingId] = React.useState(null);

	const [filters, setFilters] = React.useState(DEFAULT_FILTERS);
	const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });

	const load = React.useCallback(async () => {
		setLoading(true);
		const { didSucceed, items } = await fetchDocuments(USERS_COLLECTION);
		if (didSucceed) setUsers(items);
		setLoading(false);
	}, []);

	React.useEffect(() => {
		load();
	}, [load]);

	const setFilter = React.useCallback((key, value) => {
		setFilters((f) => ({ ...f, [key]: value }));
		// Any filter change can shrink the result set below the current page.
		setPagination((p) => ({ ...p, pageIndex: 0 }));
	}, []);

	const handleToggle = React.useCallback(
		async (user, field, value) => {
			setSavingId(user.id);
			const { didSucceed } = await updateDocument(USERS_COLLECTION, user.id, { [field]: value });
			setSavingId(null);
			if (didSucceed) {
				setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, [field]: value } : u)));
				const label = field === "isAdmin" ? "Admin access" : "Account access";
				toast.success(`${label} ${value ? "granted" : "revoked"} for ${user.name || user.email}`);
			} else {
				toast.error("Couldn't update that account — try again.");
			}
		},
		[]
	);

	// Everything except the status filter, so the status pills can show how
	// many rows each one would actually return (same pattern as GlassesTable).
	const baseFiltered = React.useMemo(() => {
		const needle = filters.search.trim().toLowerCase();
		return users.filter((u) => {
			if (needle) {
				const haystack = [u.name, u.email].filter(Boolean).join(" ").toLowerCase();
				if (!haystack.includes(needle)) return false;
			}
			if (filters.role === "admin" && !u.isAdmin) return false;
			if (filters.role === "staff" && u.isAdmin) return false;
			return true;
		});
	}, [users, filters.search, filters.role]);

	const statusCounts = React.useMemo(() => {
		const counts = { all: baseFiltered.length, active: 0, pending: 0 };
		for (const u of baseFiltered) counts[u.isActive ? "active" : "pending"] += 1;
		return counts;
	}, [baseFiltered]);

	const filtered = React.useMemo(() => {
		if (filters.status === "all") return baseFiltered;
		const wantActive = filters.status === "active";
		return baseFiltered.filter((u) => !!u.isActive === wantActive);
	}, [baseFiltered, filters.status]);

	const activeChips = React.useMemo(() => {
		const chips = [];
		if (filters.search)
			chips.push({ key: "search", label: `"${filters.search}"`, reset: "", icon: IconSearch });
		if (filters.role !== "all") {
			const opt = ROLE_OPTIONS.find((o) => o.value === filters.role);
			chips.push({ key: "role", label: opt?.label ?? filters.role, reset: "all", icon: IconShieldCheck });
		}
		return chips;
	}, [filters]);

	const pageCount = Math.max(1, Math.ceil(filtered.length / pagination.pageSize));
	const pageIndex = Math.min(pagination.pageIndex, pageCount - 1);
	const pageRows = React.useMemo(
		() => filtered.slice(pageIndex * pagination.pageSize, (pageIndex + 1) * pagination.pageSize),
		[filtered, pageIndex, pagination.pageSize]
	);

	const setPageIndex = (index) => setPagination((p) => ({ ...p, pageIndex: index }));

	if (loading) {
		return (
			<div className="flex h-32 items-center justify-center gap-2 text-sm text-muted-foreground">
				<Loader2Icon className="size-4 animate-spin" />
				Loading user accounts…
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-3">
			{/* Filter bar */}
			<div className="flex flex-wrap items-center gap-2">
				<div className="relative">
					<IconSearch className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
					<Input
						placeholder="Search name or email…"
						className="h-9 w-56 pl-8"
						value={filters.search}
						onChange={(e) => setFilter("search", e.target.value)}
						aria-label="Search user accounts"
					/>
				</div>

				<div className="mx-1 hidden h-6 w-px bg-border sm:block" />

				{/* Status pills — counts come from everything-except-status */}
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
					<Select value={filters.role} onValueChange={(v) => setFilter("role", v)}>
						<SelectTrigger className="h-9 w-36" aria-label="Role">
							<SelectValue placeholder="Role" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All roles</SelectItem>
							{ROLE_OPTIONS.map((o) => (
								<SelectItem key={o.value} value={o.value}>
									{o.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
			</div>

			{/* Active filter chips */}
			<div className="flex flex-wrap items-center gap-2">
				<span className="text-sm text-muted-foreground">
					{filtered.length} of {users.length} account{users.length === 1 ? "" : "s"}
				</span>
				{activeChips.map((chip) => {
					const ChipIcon = chip.icon;
					return (
						<Badge key={chip.key} variant="secondary" className="h-6 gap-1 bg-background/80 pr-1 pl-2">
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

			<div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-xs">
				<div className="flex items-center justify-between border-b bg-muted/40 px-5 py-3.5">
					<div className="flex items-center gap-2">
						<IconUsers className="size-4 text-primary" />
						<span className="text-sm font-semibold">User Access</span>
					</div>
					<Badge variant="outline" className="text-xs font-medium px-2.5 py-0.5">
						{users.length} account{users.length === 1 ? "" : "s"}
					</Badge>
				</div>
				<div className="overflow-x-auto">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>User</TableHead>
								<TableHead>Joined</TableHead>
								<TableHead className="text-center">Active</TableHead>
								<TableHead className="text-center">Admin</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{pageRows.length ? (
								pageRows.map((user) => {
									const isSelf = authUser?.id === user.id;
									const isSaving = savingId === user.id;
									const initial = (user.name || user.email || "?").charAt(0).toUpperCase();

									return (
										<TableRow key={user.id} className="hover:bg-muted/30">
											<TableCell>
												<div className="flex items-center gap-3">
													<Avatar className="size-8">
														<AvatarImage src={user.avatar} />
														<AvatarFallback>{initial}</AvatarFallback>
													</Avatar>
													<div className="flex flex-col">
														<span className="flex items-center gap-1.5 text-sm font-medium">
															{user.name || "Unnamed"}
															{isSelf && (
																<span className="text-[10px] font-normal text-muted-foreground">(you)</span>
															)}
															{user.isAdmin && (
																<IconShieldCheck className="size-3.5 text-primary" />
															)}
														</span>
														<span className="text-xs text-muted-foreground">{user.email}</span>
													</div>
												</div>
											</TableCell>
											<TableCell className="text-sm text-muted-foreground">
												{formatJoined(user.createdAt)}
											</TableCell>
											<TableCell>
												<div className="flex items-center justify-center">
													<Checkbox
														checked={!!user.isActive}
														disabled={isSelf || isSaving}
														onCheckedChange={(checked) =>
															handleToggle(user, "isActive", checked === true)
														}
														aria-label={`${user.isActive ? "Revoke" : "Approve"} access for ${user.name || user.email}`}
													/>
												</div>
											</TableCell>
											<TableCell>
												<div className="flex items-center justify-center">
													<Switch
														checked={!!user.isAdmin}
														disabled={isSelf || isSaving}
														onCheckedChange={(checked) => handleToggle(user, "isAdmin", checked)}
														aria-label={`${user.isAdmin ? "Revoke" : "Grant"} admin for ${user.name || user.email}`}
													/>
												</div>
											</TableCell>
										</TableRow>
									);
								})
							) : (
								<TableRow>
									<TableCell colSpan={4} className="h-24 text-center text-sm text-muted-foreground">
										{users.length ? "No accounts match these filters." : "No user accounts found."}
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>

				{/* Pagination footer */}
				<div className="flex items-center justify-between gap-4 border-t bg-muted/20 px-5 py-3">
					<div className="hidden items-center gap-2 sm:flex">
						<Label htmlFor="users-rows-per-page" className="text-sm font-medium text-muted-foreground">
							Rows per page
						</Label>
						<Select
							value={`${pagination.pageSize}`}
							onValueChange={(value) =>
								setPagination({ pageIndex: 0, pageSize: Number(value) })
							}
						>
							<SelectTrigger size="sm" className="w-20" id="users-rows-per-page">
								<SelectValue placeholder={pagination.pageSize} />
							</SelectTrigger>
							<SelectContent side="top">
								{[10, 20, 30, 50].map((pageSize) => (
									<SelectItem key={pageSize} value={`${pageSize}`}>
										{pageSize}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					</div>
					<div className="flex w-fit items-center justify-center text-sm font-medium">
						Page {pageIndex + 1} of {pageCount}
					</div>
					<div className="ml-auto flex items-center gap-1">
						<Button
							variant="outline"
							className="hidden size-7 p-0 sm:flex"
							onClick={() => setPageIndex(0)}
							disabled={pageIndex === 0}
						>
							<span className="sr-only">Go to first page</span>
							<IconChevronsLeft className="size-3.5" />
						</Button>
						<Button
							variant="outline"
							className="size-7 p-0"
							onClick={() => setPageIndex(Math.max(0, pageIndex - 1))}
							disabled={pageIndex === 0}
						>
							<span className="sr-only">Go to previous page</span>
							<IconChevronLeft className="size-3.5" />
						</Button>
						<Button
							variant="outline"
							className="size-7 p-0"
							onClick={() => setPageIndex(Math.min(pageCount - 1, pageIndex + 1))}
							disabled={pageIndex >= pageCount - 1}
						>
							<span className="sr-only">Go to next page</span>
							<IconChevronRight className="size-3.5" />
						</Button>
						<Button
							variant="outline"
							className="hidden size-7 p-0 sm:flex"
							onClick={() => setPageIndex(pageCount - 1)}
							disabled={pageIndex >= pageCount - 1}
						>
							<span className="sr-only">Go to last page</span>
							<IconChevronsRight className="size-3.5" />
						</Button>
					</div>
				</div>
			</div>
		</div>
	);
}
