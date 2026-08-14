"use client";

// Purchase-order state, persisted to Firestore. Same Context-provider shape
// as the other Firestore-backed stores (storage-locations-store.jsx,
// medication-batches-store.jsx, defects-store.jsx).
//
// A purchase order is what's been *ordered* from a supplier; a batch is what
// actually *arrived*. They're kept as separate records because an order can
// sit open for weeks, be partially filled, or be cancelled outright — none
// of which a batch (which only exists once stock is physically logged)
// models well.

import * as React from "react";
import {
	createDocument,
	updateDocument,
	deleteDocument,
	fetchDocuments,
} from "@/firebase/databaseOperations";

const COLLECTION = "purchaseOrders";

export const PO_STAGES = ["Draft", "Ordered", "Partially received", "Received"];

const PurchaseOrdersContext = React.createContext(null);

function nextOrderNumber(orders) {
	const year = new Date().getFullYear();
	const prefix = `PO-${year}-`;
	const highest = orders.reduce((max, o) => {
		if (!o.orderNumber?.startsWith(prefix)) return max;
		const n = Number(o.orderNumber.slice(prefix.length));
		return Number.isFinite(n) && n > max ? n : max;
	}, 0);
	return `${prefix}${String(highest + 1).padStart(3, "0")}`;
}

export function orderTotal(order) {
	return (Number(order.quantity) || 0) * (Number(order.unitCost) || 0);
}

/** Overdue only matters while the order is still outstanding. */
export function isOverdue(order) {
	if (!order.expectedDate) return false;
	if (order.status === "Received" || order.status === "Cancelled") return false;
	return new Date(order.expectedDate).getTime() < Date.now();
}

export function PurchaseOrdersProvider({ children }) {
	const [orders, setOrders] = React.useState([]);
	const [loading, setLoading] = React.useState(true);

	const load = React.useCallback(async () => {
		setLoading(true);
		const { didSucceed, items } = await fetchDocuments(COLLECTION);
		if (didSucceed) setOrders(items);
		setLoading(false);
	}, []);

	React.useEffect(() => {
		load();
	}, [load]);

	// Writes to Firestore first and only updates local state on success, so a
	// failed write doesn't leave an order on screen that was never saved.
	const addOrder = React.useCallback(async (entry) => {
		const now = new Date();
		const doc = { status: "Draft", ...entry, createdAt: now, updatedAt: now };
		const { didSucceed, docId } = await createDocument(doc, COLLECTION);
		if (!didSucceed) return { didSucceed: false };
		const order = { ...doc, id: docId };
		setOrders((prev) => [order, ...prev]);
		return { didSucceed: true, order };
	}, []);

	// `updatedAt` is always stamped here, never taken from the caller — every
	// edit should move it, and a caller can't forget to bump it.
	const updateOrder = React.useCallback(async (id, patch) => {
		const fullPatch = { ...patch, updatedAt: new Date() };
		const { didSucceed } = await updateDocument(COLLECTION, id, fullPatch);
		if (didSucceed) {
			setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...fullPatch } : o)));
		}
		return { didSucceed };
	}, []);

	const removeOrder = React.useCallback(async (id) => {
		const { didSucceed } = await deleteDocument(COLLECTION, id);
		if (didSucceed) setOrders((prev) => prev.filter((o) => o.id !== id));
		return { didSucceed };
	}, []);

	// Called from wherever an item that came out of this order gets marked
	// sold (glasses inventory, medication stock) — never from the Purchased
	// page itself. `soldCount` accumulates across every sale linked to the
	// order; `isSold` just flags that at least one has happened, so the
	// table can show a quick badge without doing the count comparison.
	const markSoldUnits = React.useCallback(
		async (id, qty = 1) => {
			const order = orders.find((o) => o.id === id);
			if (!order) return { didSucceed: false };
			const soldCount = Math.min((Number(order.soldCount) || 0) + qty, Number(order.quantity) || Infinity);
			return updateOrder(id, { soldCount, isSold: soldCount > 0 });
		},
		[orders, updateOrder]
	);

	const value = React.useMemo(
		() => ({
			orders,
			loading,
			addOrder,
			updateOrder,
			removeOrder,
			markSoldUnits,
			refresh: load,
			nextOrderNumber: () => nextOrderNumber(orders),
		}),
		[orders, loading, addOrder, updateOrder, removeOrder, markSoldUnits, load]
	);

	return <PurchaseOrdersContext.Provider value={value}>{children}</PurchaseOrdersContext.Provider>;
}

export function usePurchaseOrders() {
	const ctx = React.useContext(PurchaseOrdersContext);
	if (!ctx) throw new Error("usePurchaseOrders must be used within a PurchaseOrdersProvider");
	return ctx;
}
