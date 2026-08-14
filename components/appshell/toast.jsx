"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { useToast } from "@/context/toast-context";
import { CheckCircleIcon, AlertCircleIcon, InfoIcon, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";

function ToastItem({ toast, onRemove }) {
	const getIcon = () => {
		switch (toast.type) {
			case "success":
				return <CheckCircleIcon className="size-5 text-green-500" />;
			case "error":
				return <AlertCircleIcon className="size-5 text-red-500" />;
			case "warning":
				return <AlertCircleIcon className="size-5 text-yellow-500" />;
			default:
				return <InfoIcon className="size-5 text-blue-500" />;
		}
	};

	const getBackgroundColor = () => {
		switch (toast.type) {
			case "success":
				return "bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800";
			case "error":
				return "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800";
			case "warning":
				return "bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800";
			default:
				return "bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800";
		}
	};

	return (
		<motion.div
			initial={{ opacity: 0, y: 20, scale: 0.95 }}
			animate={{ opacity: 1, y: 0, scale: 1 }}
			exit={{ opacity: 0, y: -20, scale: 0.95 }}
			transition={{ duration: 0.2 }}
			className={cn(
				"flex items-center gap-3 rounded-lg border px-4 py-3 shadow-lg",
				getBackgroundColor()
			)}
		>
			{getIcon()}
			<span className="flex-1 text-sm font-medium">{toast.message}</span>
			<button
				onClick={() => onRemove(toast.id)}
				className="rounded-md hover:bg-black/10 dark:hover:bg-white/10 p-1 transition-colors"
			>
				<XIcon className="size-4" />
			</button>
		</motion.div>
	);
}

export function ToastContainer() {
	const { toasts, removeToast } = useToast();

	return (
		<div className="fixed bottom-8 right-8 z-[100] flex max-w-md flex-col gap-3 pointer-events-none">
			<AnimatePresence mode="popLayout">
				{toasts.map((toast) => (
					<div key={toast.id} className="pointer-events-auto">
						<ToastItem toast={toast} onRemove={removeToast} />
					</div>
				))}
			</AnimatePresence>
		</div>
	);
}
