"use client";

import * as React from "react";
import { IconMapPin, IconPlus } from "@tabler/icons-react";
import { toast } from "sonner";

import { useStorageLocations } from "@/lib/storage-locations-store";
import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";

/**
 * AddLocationDialog
 * Registers a room + shelf pair storage can be assigned to. Same
 * trigger/form/footer shape as AddBatchDialog so Storage Locations reads as
 * the same kind of screen as Batches.
 */
export function AddLocationDialog({ trigger }) {
	const { locations, addLocation } = useStorageLocations();
	const [open, setOpen] = React.useState(false);
	const [submitting, setSubmitting] = React.useState(false);

	async function handleSubmit(e) {
		e.preventDefault();
		const form = e.currentTarget;
		const data = new FormData(form);
		const room = (data.get("room") || "").toString().trim();
		const shelf = (data.get("shelf") || "").toString().trim();
		const notes = (data.get("notes") || "").toString().trim();

		if (!room || !shelf) return;

		const duplicate = locations.some(
			(l) => l.room.toLowerCase() === room.toLowerCase() && l.shelf.toLowerCase() === shelf.toLowerCase()
		);
		if (duplicate) {
			toast.error(`${room} — ${shelf} is already registered`);
			return;
		}

		setSubmitting(true);
		const { didSucceed } = await addLocation({ room, shelf, notes });
		setSubmitting(false);

		if (!didSucceed) {
			toast.error("Couldn't save that location — try again.");
			return;
		}

		toast.success(`${room} — ${shelf} added`);
		setOpen(false);
		form.reset();
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger
				render={
					trigger ?? (
						<Button size="sm" className="h-9 gap-1.5 px-3">
							<IconPlus />
							<span className="hidden lg:inline">New location</span>
						</Button>
					)
				}
			/>
			<DialogContent className="sm:max-w-sm">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2">
						<IconMapPin className="size-5 text-primary" />
						Add storage location
					</DialogTitle>
					<DialogDescription>Register a room and shelf batches can be assigned to.</DialogDescription>
				</DialogHeader>
				<form id="location-form" onSubmit={handleSubmit} className="flex flex-col gap-4">
					<div className="flex flex-col gap-3">
						<Label htmlFor="room">Room *</Label>
						<Input id="room" name="room" placeholder="e.g., Main Warehouse" required autoFocus />
					</div>
					<div className="flex flex-col gap-3">
						<Label htmlFor="shelf">Shelf *</Label>
						<Input id="shelf" name="shelf" placeholder="e.g., A1" required />
					</div>
					<div className="flex flex-col gap-3">
						<Label htmlFor="notes">Notes</Label>
						<Textarea id="notes" name="notes" placeholder="Optional" />
					</div>
				</form>
				<DialogFooter>
					<DialogClose render={<Button variant="outline">Cancel</Button>} />
					<Button type="submit" form="location-form" disabled={submitting}>
						{submitting ? "Adding…" : "Add location"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
