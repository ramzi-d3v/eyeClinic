"use client";

import * as React from "react";
import { IconPlus, IconRefresh, IconShoppingBag } from "@tabler/icons-react";
import { toast } from "sonner";

import { usePurchaseOrders } from "@/lib/purchase-orders-store";
import { useStorageLocations, locationLabel } from "@/lib/storage-locations-store";
import { useInputs } from "@/lib/inputLib";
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

const PO_CATEGORIES = ["Glasses", "Frame", "Spectacles", "Lens", "Contact lens", "Medication"];

/**
 * AddPurchaseOrderDialog
 * Registers or edits a supplier order. Same trigger/footer shape as the
 * batch dialogs so Purchase Orders reads as the same kind of screen.
 *
 * Open state is controlled when `open`/`onOpenChange` are passed (e.g. from
 * a row's "Edit" menu item, which can't itself host a DialogTrigger) and
 * otherwise manages itself behind `trigger`.
 */
export function AddPurchaseOrderDialog({
	trigger,
	order: existingOrder = null,
	open: openProp,
	onOpenChange: onOpenChangeProp,
}) {
	const { addOrder, updateOrder, nextOrderNumber } = usePurchaseOrders();
	const { locations } = useStorageLocations();
	const { units } = useInputs();
	const isControlled = openProp !== undefined;
	const [internalOpen, setInternalOpen] = React.useState(false);
	const open = isControlled ? openProp : internalOpen;
	const setOpen = isControlled ? onOpenChangeProp : setInternalOpen;
	const [orderNumber, setOrderNumber] = React.useState("");
	const [submitting, setSubmitting] = React.useState(false);
	const isEditing = !!existingOrder;

	React.useEffect(() => {
		if (open) {
			setOrderNumber(isEditing ? existingOrder.orderNumber : nextOrderNumber());
		}
	}, [open, isEditing, existingOrder, nextOrderNumber]);

	async function handleSubmit(e) {
		e.preventDefault();
		const form = e.currentTarget;
		const data = new FormData(form);
		const get = (k, fallback = "") => data.get(k) || fallback;

		const storageLocationId = get("storageLocationId", "");
		const storageLocation = locations.find((l) => l.id === storageLocationId);

		const entry = {
			orderNumber: get("orderNumber") || nextOrderNumber(),
			supplier: get("supplier", "Unassigned"),
			category: get("category", "Glasses"),
			itemDescription: get("itemDescription", ""),
			quantity: Number(get("quantity", "0")) || 0,
			unit: get("unit", ""),
			unitCost: Number(get("unitCost", "0")) || 0,
			orderDate: get("orderDate") || null,
			expectedDate: get("expectedDate") || null,
			storageLocationId,
			// Snapshot the label too — if the location is later renamed or
			// removed from the registry, the order still shows where it was
			// meant to go.
			storageLocation: storageLocation ? locationLabel(storageLocation) : "",
			notes: get("notes", ""),
		};

		setSubmitting(true);
		const { didSucceed } = isEditing
			? await updateOrder(existingOrder.id, entry)
			: await addOrder({ ...entry, status: "Draft" });
		setSubmitting(false);

		if (!didSucceed) {
			toast.error("Couldn't save that order — try again.");
			return;
		}

		toast.success(
			isEditing ? `Order ${entry.orderNumber} updated` : `Order ${entry.orderNumber} created`
		);
		setOpen(false);
		form.reset();
	}

	// A row's "Edit" menu item opens this dialog by flipping the controlled
	// `open` prop directly — it has no element here to host a DialogTrigger,
	// so skip rendering one rather than showing a stray default button.
	const showTrigger = trigger !== null;

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			{showTrigger && (
				<DialogTrigger
					render={
						trigger ?? (
							<Button size="sm">
								<IconPlus />
								<span className="hidden lg:inline">New order</span>
							</Button>
						)
					}
				/>
			)}
			<DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg">
				<DialogHeader className="gap-1 px-6 pt-6">
					<DialogTitle className="flex items-center gap-2">
						<IconShoppingBag className="size-5 text-primary" />
						{isEditing ? "Edit purchase order" : "Create purchase order"}
					</DialogTitle>
					<DialogDescription>
						{isEditing
							? `Update the details for order ${existingOrder.orderNumber}.`
							: "Log an order placed with a supplier."}
					</DialogDescription>
				</DialogHeader>
				<form
					id="purchase-order-form"
					onSubmit={handleSubmit}
					className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 py-4"
				>
					<div className="flex flex-col gap-3">
						<Label htmlFor="orderNumber">Order number</Label>
						<InputGroup>
							<InputGroupInput
								id="orderNumber"
								name="orderNumber"
								value={orderNumber}
								onChange={(e) => setOrderNumber(e.target.value)}
								placeholder="PO-2026-003"
							/>
							<InputGroupAddon align="inline-end">
								<InputGroupButton
									type="button"
									size="icon-xs"
									title="Auto-generate next order number"
									onClick={() => setOrderNumber(nextOrderNumber())}
								>
									<IconRefresh className="size-4" />
									<span className="sr-only">Regenerate order number</span>
								</InputGroupButton>
							</InputGroupAddon>
						</InputGroup>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col gap-3">
							<Label htmlFor="supplier">Supplier</Label>
							<Input
								id="supplier"
								name="supplier"
								placeholder="Luxottica"
								defaultValue={existingOrder?.supplier}
								required
							/>
						</div>
						<div className="flex flex-col gap-3">
							<Label htmlFor="category">Category</Label>
							<Select name="category" defaultValue={existingOrder?.category || "Glasses"}>
								<SelectTrigger id="category" className="w-full">
									<SelectValue placeholder="Select a category" />
								</SelectTrigger>
								<SelectContent>
									{PO_CATEGORIES.map((c) => (
										<SelectItem key={c} value={c}>
											{c}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>

					<div className="flex flex-col gap-3">
						<Label htmlFor="itemDescription">What's being ordered</Label>
						<Input
							id="itemDescription"
							name="itemDescription"
							placeholder="e.g. Aviator classic — assorted colours"
							defaultValue={existingOrder?.itemDescription}
						/>
					</div>

					<div className="grid grid-cols-3 gap-4">
						<div className="flex flex-col gap-3">
							<Label htmlFor="quantity">Quantity</Label>
							<Input
								id="quantity"
								name="quantity"
								type="number"
								min="0"
								placeholder="300"
								defaultValue={existingOrder?.quantity}
								required
							/>
						</div>
						<div className="flex flex-col gap-3">
							<Label htmlFor="unit">Unit</Label>
							<Select name="unit" defaultValue={existingOrder?.unit || units[0] || ""}>
								<SelectTrigger id="unit" className="w-full">
									<SelectValue placeholder="Unit" />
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
						<div className="flex flex-col gap-3">
							<Label htmlFor="unitCost">Unit cost</Label>
							<Input
								id="unitCost"
								name="unitCost"
								type="number"
								step="0.01"
								min="0"
								placeholder="84.00"
								defaultValue={existingOrder?.unitCost}
							/>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-4">
						<div className="flex flex-col gap-3">
							<Label htmlFor="orderDate">Order date</Label>
							<Input
								id="orderDate"
								name="orderDate"
								type="date"
								defaultValue={existingOrder?.orderDate || ""}
							/>
						</div>
						<div className="flex flex-col gap-3">
							<Label htmlFor="expectedDate">Expected date</Label>
							<Input
								id="expectedDate"
								name="expectedDate"
								type="date"
								defaultValue={existingOrder?.expectedDate || ""}
							/>
						</div>
					</div>

					<div className="flex flex-col gap-3">
						<Label htmlFor="storageLocationId">Destination location</Label>
						<Select name="storageLocationId" defaultValue={existingOrder?.storageLocationId || ""}>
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
					</div>

					<div className="flex flex-col gap-3">
						<Label htmlFor="notes">Notes</Label>
						<Textarea
							id="notes"
							name="notes"
							placeholder="Optional"
							defaultValue={existingOrder?.notes}
						/>
					</div>
				</form>
				<DialogFooter className="bg-transparent px-6 pb-6">
					<DialogClose render={<Button variant="outline">Cancel</Button>} />
					<Button type="submit" form="purchase-order-form" disabled={submitting}>
						{submitting ? "Saving…" : isEditing ? "Save changes" : "Create order"}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
