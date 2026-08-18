"use client";

import * as React from "react";
import { IconPill, IconPlus, IconRefresh } from "@tabler/icons-react";
import { toast } from "sonner";

import { useMedicationBatches } from "@/lib/medication-batches-store";
import { useStorageLocations, locationLabel } from "@/lib/storage-locations-store";
import { useInputs } from "@/lib/inputLib";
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
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput,
} from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

// MED_FORMS is now managed in the input manager (Firestore), not hardcoded here

/**
 * AddMedicationBatchDialog
 * Registers a medication batch in one form — same trigger/footer shape as
 * AddBatchDialog so Batch Medication reads as the same kind of screen as
 * Batch Inventory. Batch number is auto-suggested (MED-year-seq) but stays
 * editable.
 *
 * Pass an existing `batch` to edit it in place, or a `referenceBatch` to add
 * another drug line under that same batch number instead — the batch number
 * locks to the reference and the new row inherits its status/location, the
 * same way AddBatchDialog's "add item to batch" mode works for glasses.
 *
 * Open state is controlled when `open`/`onOpenChange` are passed (e.g. from
 * a row's "Edit" menu item, which can't itself host a DialogTrigger) and
 * otherwise manages itself behind `trigger`.
 */
export function AddMedicationBatchDialog({
	trigger,
	batch: existingBatch = null,
	referenceBatch = null,
	prefill = null,
	onSuccess,
	open: openProp,
	onOpenChange: onOpenChangeProp,
}) {
	const { addBatch, updateBatch, nextBatchNumber } = useMedicationBatches();
	const { locations } = useStorageLocations();
	const { units, suppliers, forms } = useInputs();
	const isControlled = openProp !== undefined;
	const [internalOpen, setInternalOpen] = React.useState(false);
	const open = isControlled ? openProp : internalOpen;
	const setOpen = isControlled ? onOpenChangeProp : setInternalOpen;
	const [batchNumber, setBatchNumber] = React.useState("");
	// Defaults to "yes, this expires" for a new entry — most medication does
	// — but an edit picks up whatever the record already says, including
	// "no expiry set".
	const [hasExpiry, setHasExpiry] = React.useState(true);
	const [submitting, setSubmitting] = React.useState(false);
	const isEditing = !!existingBatch;
	const isAddingToExisting = !isEditing && !!referenceBatch;

	React.useEffect(() => {
		if (open) {
			setBatchNumber(
				isEditing
					? existingBatch.batchNumber
					: isAddingToExisting
						? referenceBatch.batchNumber
						: nextBatchNumber()
			);
			setHasExpiry(isEditing ? !!existingBatch.expiryDate : true);
		}
	}, [open, isEditing, existingBatch, isAddingToExisting, referenceBatch, nextBatchNumber]);

	async function handleSubmit(e) {
		e.preventDefault();
		const form = e.currentTarget;
		const data = new FormData(form);
		const get = (k, fallback = "") => data.get(k) || fallback;

		const storageLocationId = get("storageLocationId", "");
		const storageLocation = locations.find((l) => l.id === storageLocationId);

		const entry = {
			batchNumber: isAddingToExisting ? referenceBatch.batchNumber : get("batchNumber") || nextBatchNumber(),
			drugName: get("drugName", "Untitled medication"),
			form: get("form", forms?.[0] || ""),
			quantity: Number(get("quantity", "0")) || 0,
			unit: get("unit", "Bottles"),
			costPrice: get("costPrice", "0"),
			price: get("price", "0"),
			expiryDate: hasExpiry ? get("expiryDate") || null : null,
			supplier: get("supplier", "Unassigned"),
			storageLocationId,
			storageLocation: storageLocation ? locationLabel(storageLocation) : "",
			notes: get("notes", ""),
		};

		setSubmitting(true);
		let didSucceed;
		let created;
		if (isEditing) {
			({ didSucceed } = await updateBatch(existingBatch.id, entry));
		} else if (isAddingToExisting) {
			// New line under the same batch — inherits where the rest of the
			// batch already stands (status, receiving date) rather than
			// resetting to "Pending".
			({ didSucceed, batch: created } = await addBatch({
				...entry,
				status: referenceBatch.status,
				receivedDate: referenceBatch.receivedDate || null,
			}));
		} else {
			({ didSucceed, batch: created } = await addBatch({
				...entry,
				receivedDate: null,
				status: "Pending",
			}));
		}
		setSubmitting(false);

		if (!didSucceed) {
			toast.error("Couldn't save that batch — try again.");
			return;
		}

		toast.success(
			isEditing
				? `${entry.drugName} updated`
				: isAddingToExisting
					? `${entry.drugName} added to batch ${entry.batchNumber}`
					: `Batch ${entry.batchNumber} created for ${entry.drugName}`
		);
		setOpen(false);
		form.reset();
		setBatchNumber("");
		// Hands back the batch id and quantity so a caller like the receive
		// flow can book this delivery against its purchase order.
		if (onSuccess) {
			onSuccess({
				batchId: created?.id ?? existingBatch?.id,
				quantity: entry.quantity,
			});
		}
	}

	// A row's "Edit" menu item opens this dialog by flipping the controlled
	// `open` prop directly — it has no element here to host a DialogTrigger,
	// so skip rendering one rather than showing a stray default "New batch"
	// button.
	const showTrigger = trigger !== null;

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{showTrigger && (
				<DialogTrigger>
					{trigger ?? (
						<Button size="sm">
							<IconPlus />
							<span className="hidden lg:inline">New batch</span>
						</Button>
					)}
				</DialogTrigger>
			)}
			<DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-3xl">
				<DialogHeader className="gap-1 px-6 pt-6">
					<DialogTitle className="flex items-center gap-2">
						<IconPill className="size-5 text-primary" />
						{isEditing
							? "Edit medication batch"
							: isAddingToExisting
								? "Add medication to batch"
								: "Register medication batch"}
					</DialogTitle>
					<DialogDescription>
						{isEditing
							? `Update the details for batch ${existingBatch.batchNumber}.`
							: isAddingToExisting
								? `Register another drug received in batch ${referenceBatch.batchNumber}.`
								: "Log an incoming batch of medication or drops."}
					</DialogDescription>
				</DialogHeader>
				<form
					id="medication-batch-form"
					onSubmit={handleSubmit}
					className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4"
				>
					{isAddingToExisting ? (
						<div className="flex flex-col gap-3">
							<Label>Batch</Label>
							<div className="rounded-lg border border-input bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
								{referenceBatch.batchNumber} · {referenceBatch.status}
							</div>
						</div>
					) : (
						<div className="grid grid-cols-2 gap-4">
							<div className="flex flex-col gap-3">
								<Label htmlFor="batchNumber">Batch number</Label>
								<InputGroup>
									<InputGroupInput
										id="batchNumber"
										name="batchNumber"
										value={batchNumber}
										onChange={(e) => setBatchNumber(e.target.value)}
										placeholder="MED-2026-003"
									/>
									<InputGroupAddon align="inline-end">
										<InputGroupButton
											type="button"
											size="icon-xs"
											title="Auto-generate next batch number"
											onClick={() => setBatchNumber(nextBatchNumber())}
										>
											<IconRefresh className="size-4" />
											<span className="sr-only">Regenerate batch number</span>
										</InputGroupButton>
									</InputGroupAddon>
								</InputGroup>
							</div>
							<div className="flex flex-col gap-3">
								<Label htmlFor="drugName">Drug name</Label>
								<Input
									id="drugName"
									name="drugName"
									placeholder="Tropicamide"
									defaultValue={existingBatch?.drugName ?? prefill?.drugName}
									required
								/>
							</div>
						</div>
					)}

					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col gap-3">
							<Label htmlFor="form">Form</Label>
							<Select name="form" defaultValue={existingBatch?.form || forms?.[0] || ""}>
								<SelectTrigger id="form" className="w-full">
									<SelectValue placeholder="Select a form" />
								</SelectTrigger>
								<SelectContent>
									{forms?.length ? (
										forms.map((f) => (
											<SelectItem key={f} value={f}>
												{f}
											</SelectItem>
										))
									) : (
										<SelectItem value="" disabled>
											No forms registered yet
										</SelectItem>
									)}
								</SelectContent>
							</Select>
						</div>
						<div className="flex flex-col gap-3">
							<Label htmlFor="unit">Unit</Label>
							<Select name="unit" defaultValue={existingBatch?.unit || prefill?.unit || units[0] || ""}>
								<SelectTrigger id="unit" className="w-full">
									<SelectValue placeholder="Select a unit" />
								</SelectTrigger>
								<SelectContent>
									{units.length ? (
										units.map((u) => (
											<SelectItem key={u} value={u}>
												{u}
											</SelectItem>
										))
									) : (
										<SelectItem value="" disabled>
											No units registered yet
										</SelectItem>
									)}
								</SelectContent>
							</Select>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col gap-3">
							<Label htmlFor="quantity">Quantity</Label>
							<Input
								id="quantity"
								name="quantity"
								type="number"
								min="0"
								placeholder="120"
								defaultValue={existingBatch?.quantity ?? prefill?.quantity}
								required
							/>
						</div>

						<div className="flex flex-col gap-3">
							<div className="flex items-center gap-2">
								<Checkbox
									id="hasExpiry"
									checked={hasExpiry}
									onCheckedChange={(checked) => setHasExpiry(checked === true)}
								/>
								<Label htmlFor="hasExpiry" className="cursor-pointer font-normal">
									This medication expires
								</Label>
							</div>
							{hasExpiry && (
								<Input
									id="expiryDate"
									name="expiryDate"
									type="date"
									defaultValue={existingBatch?.expiryDate || ""}
									required
								/>
							)}
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col gap-3">
							<Label htmlFor="costPrice">Cost price (per unit)</Label>
							<Input
								id="costPrice"
								name="costPrice"
								type="number"
								step="0.01"
								min="0"
								placeholder="4.50"
								defaultValue={existingBatch?.costPrice ?? prefill?.costPrice}
							/>
						</div>
						<div className="flex flex-col gap-3">
							<Label htmlFor="price">Selling price (per unit)</Label>
							<Input
								id="price"
								name="price"
								type="number"
								step="0.01"
								min="0"
								placeholder="9.00"
								defaultValue={existingBatch?.price}
							/>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col gap-3">
							<Label htmlFor="supplier">Supplier</Label>
							<Select name="supplier" defaultValue={existingBatch?.supplier || referenceBatch?.supplier || prefill?.supplier || ""}>
								<SelectTrigger id="supplier" className="h-9 min-w-0 w-full">
									<SelectValue placeholder="Select supplier" />
								</SelectTrigger>
								<SelectContent>
									{suppliers?.length ? (
										suppliers.map((supp) => (
											<SelectItem key={supp} value={supp}>
												{supp}
											</SelectItem>
										))
									) : (
										<SelectItem value="" disabled>
											No suppliers registered yet
										</SelectItem>
									)}
								</SelectContent>
							</Select>
						</div>

						<div className="flex flex-col gap-3">
							<Label htmlFor="storageLocationId">Storage location</Label>
							<Select
								name="storageLocationId"
								defaultValue={existingBatch?.storageLocationId || referenceBatch?.storageLocationId || prefill?.storageLocationId || ""}
							>
								<SelectTrigger id="storageLocationId" className="w-full">
									<SelectValue placeholder="Select a room / shelf" />
								</SelectTrigger>
								<SelectContent>
									{locations.length ? (
										locations.map((loc) => (
											<SelectItem key={loc.id} value={loc.id}>
												{locationLabel(loc)}
											</SelectItem>
										))
									) : (
										<SelectItem value="" disabled>
											No locations registered yet
										</SelectItem>
									)}
								</SelectContent>
							</Select>
							<p className="text-xs text-muted-foreground">
								Register rooms and shelves under Storage → Storage Locations.
							</p>
						</div>
					</div>

					<div className="flex flex-col gap-3">
						<Label htmlFor="notes">Notes</Label>
						<Textarea id="notes" name="notes" placeholder="Optional" defaultValue={existingBatch?.notes} />
					</div>
				</form>
				<DialogFooter className="bg-transparent px-6 pb-6">
					<DialogClose>
						<Button variant="outline">Cancel</Button>
					</DialogClose>
					<Button type="submit" form="medication-batch-form" disabled={submitting}>
						{submitting ? "Saving…" : isEditing ? "Save changes" : "Create batch"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
