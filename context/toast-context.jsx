"use client";

import * as React from "react";

const ToastContext = React.createContext(undefined);

export function ToastProvider({ children }) {
	const [toasts, setToasts] = React.useState([]);

	const addToast = React.useCallback((message, options = {}) => {
		const id = Math.random().toString(36).substr(2, 9);
		const toast = {
			id,
			message,
			type: options.type || "default",
			duration: options.duration || 3000,
		};

		setToasts((prev) => [...prev, toast]);

		// Auto-remove toast after duration
		if (toast.duration > 0) {
			setTimeout(() => {
				removeToast(id);
			}, toast.duration);
		}

		return id;
	}, []);

	const removeToast = React.useCallback((id) => {
		setToasts((prev) => prev.filter((toast) => toast.id !== id));
	}, []);

	const value = {
		toasts,
		addToast,
		removeToast,
	};

	return (
		<ToastContext.Provider value={value}>
			{children}
		</ToastContext.Provider>
	);
}

export function useToast() {
	const context = React.useContext(ToastContext);
	if (!context) {
		throw new Error("useToast must be used within ToastProvider");
	}
	return context;
}
