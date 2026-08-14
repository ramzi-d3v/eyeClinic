"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";

export function ConfirmationDialog({
	open,
	onOpenChange,
	title = "Confirm",
	description = "Are you sure?",
	onConfirm,
	onCancel,
	confirmText = "Yes",
	cancelText = "No",
	variant = "default",
}) {
	const handleConfirm = () => {
		onConfirm?.();
		onOpenChange?.(false);
	};

	const handleCancel = () => {
		onCancel?.();
		onOpenChange?.(false);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					{description && <DialogDescription>{description}</DialogDescription>}
				</DialogHeader>
				<DialogFooter className="mt-8 flex gap-2 sm:justify-end">
					<Button onClick={handleCancel} variant="outline">
						{cancelText}
					</Button>
					<Button onClick={handleConfirm} variant={variant}>
						{confirmText}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
