"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, PencilIcon, ShieldCheckIcon, XIcon } from "lucide-react";

import { useAuth } from "@/context/auth-context";
import { updateDocument } from "@/firebase/databaseOperations";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileContent() {
	const router = useRouter();
	const { authUser } = useAuth();
	const isAdmin = !!authUser?.isAdmin;

	const [editing, setEditing] = React.useState(false);
	const [name, setName] = React.useState(authUser?.name || "");
	const [saving, setSaving] = React.useState(false);

	React.useEffect(() => {
		setName(authUser?.name || "");
	}, [authUser?.name]);

	const initial = (authUser?.name || authUser?.email || "?").charAt(0).toUpperCase();

	const handleSave = async () => {
		const trimmed = name.trim();
		if (!trimmed || !authUser?.id) return;
		setSaving(true);
		const { didSucceed } = await updateDocument("users", authUser.id, { name: trimmed });
		setSaving(false);
		if (didSucceed) {
			toast.success("Profile updated");
			setEditing(false);
		} else {
			toast.error("Couldn't save your changes — try again.");
		}
	};

	const handleCancel = () => {
		setName(authUser?.name || "");
		setEditing(false);
	};

	return (
		<main className="flex min-h-svh flex-col bg-background">
			<div className="flex items-center justify-between px-5 py-4">
				<Button className="gap-1.5 text-muted-foreground" onClick={() => router.back()} size="sm" variant="ghost">
					<ArrowLeftIcon />
					Go back
				</Button>
			</div>

			<div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-5 pb-16">
				<div className="flex flex-col gap-1">
					<h1 className="font-heading text-2xl font-semibold title-gradient">Profile</h1>
					<p className="text-sm text-muted-foreground">
						Your account details{isAdmin ? " and clinic-wide access management." : "."}
					</p>
				</div>

				{/* Personal profile details */}
				<div className="flex flex-col gap-5 rounded-2xl border border-border/70 bg-card p-6 shadow-xs">
					<div className="flex items-start justify-between gap-4">
						<div className="flex items-center gap-4">
							<Avatar className="size-16">
								<AvatarImage src={authUser?.avatar} />
								<AvatarFallback className="text-lg">{initial}</AvatarFallback>
							</Avatar>
							<div className="flex flex-col gap-1">
								{editing ? (
									<Input
										autoFocus
										value={name}
										onChange={(e) => setName(e.target.value)}
										className="h-8 w-56"
										placeholder="Your name"
									/>
								) : (
									<span className="text-lg font-semibold">{authUser?.name || "Unnamed"}</span>
								)}
								<span className="text-sm text-muted-foreground">{authUser?.email}</span>
							</div>
						</div>

						{editing ? (
							<div className="flex items-center gap-1.5">
								<Button size="icon" variant="ghost" className="size-8" onClick={handleCancel} disabled={saving}>
									<XIcon className="size-4" />
									<span className="sr-only">Cancel</span>
								</Button>
								<Button size="icon" className="size-8" onClick={handleSave} disabled={saving || !name.trim()}>
									<CheckIcon className="size-4" />
									<span className="sr-only">Save</span>
								</Button>
							</div>
						) : (
							<Button size="sm" variant="outline" className="gap-1.5" onClick={() => setEditing(true)}>
								<PencilIcon className="size-3.5" />
								Edit
							</Button>
						)}
					</div>

					<div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
						{isAdmin && (
							<Badge variant="outline" className="gap-1 border-primary/30 bg-primary/10 text-primary">
								<ShieldCheckIcon className="size-3.5" />
								Admin
							</Badge>
						)}
						<Badge
							variant="outline"
							className={
								authUser?.isActive
									? "border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400"
									: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
							}
						>
							{authUser?.isActive ? "Active" : "Pending approval"}
						</Badge>
						{authUser?.isEmailVerified && (
							<Badge variant="outline" className="border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400">
								Email verified
							</Badge>
						)}
					</div>
				</div>

				{/* Admin-only: link out to the dedicated user permissions page */}
				{isAdmin && (
					<button
						type="button"
						onClick={() => router.push("/admin/users")}
						className="group flex items-center justify-between gap-4 rounded-2xl border border-border/70 bg-card p-6 text-left shadow-xs transition-colors hover:border-primary/40 hover:bg-muted/30"
					>
						<div className="flex items-center gap-4">
							<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
								<ShieldCheckIcon className="size-5" />
							</div>
							<div className="flex flex-col gap-0.5">
								<span className="text-base font-semibold">User Permissions</span>
								<span className="text-sm text-muted-foreground">
									Approve new accounts and grant or revoke admin access. Visible to admins only.
								</span>
							</div>
						</div>
						<ArrowRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
					</button>
				)}
			</div>
		</main>
	);
}
