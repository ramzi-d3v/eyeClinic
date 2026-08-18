"use client";

import * as React from "react";
import { LoaderCircleIcon } from "lucide-react";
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
	confirmLoading = false,
}) {
	const handleConfirm = () => {
		onConfirm?.();
		onOpenChange?.(false);
	};

	const handleCancel = () => {
		if (confirmLoading) return;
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
					<Button onClick={handleCancel} variant="outline" disabled={confirmLoading}>
						{cancelText}
					</Button>
					<Button
						className="gap-1.5"
						onClick={handleConfirm}
						variant={variant}
						disabled={confirmLoading}
					>
						{confirmLoading && <LoaderCircleIcon className="size-4 animate-spin" />}
						{confirmText}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
