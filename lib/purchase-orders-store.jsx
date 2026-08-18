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

// Every status an order can sit in, in the order it normally moves through.
// "Cancelled" is terminal and sits outside that progression. The Purchased
// page's status filter is built from this, so the two can't drift apart.
export const PO_STAGES = [
	"Draft",
	"Ordered",
	"Partially received",
	"Received",
	"Cancelled",
];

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

/** How many units of this order have actually arrived and been logged. */
export function receivedQuantity(order) {
	return Number(order.receivedQuantity) || 0;
}

/** Units still owed by the supplier — never negative, even on an over-delivery. */
export function outstandingQuantity(order) {
	return Math.max(0, (Number(order.quantity) || 0) - receivedQuantity(order));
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

	// Records a delivery against this order. Stock itself is never touched
	// here — the caller has already logged the batch that physically
	// arrived, and a batch is the only thing in this app that moves stock
	// in. This just books the receipt against the order and links it to
	// that batch, so an order can't be quietly received twice and there's a
	// trail from "what we ordered" to "what arrived".
	//
	// Partial deliveries accumulate: receiving 200 of 300 leaves the order
	// "Partially received" and still owing 100.
	const receiveOrder = React.useCallback(
		async (id, { quantity, batchId } = {}) => {
			const order = orders.find((o) => o.id === id);
			if (!order) return { didSucceed: false };

			const ordered = Number(order.quantity) || 0;
			const already = receivedQuantity(order);
			// Cap at what was ordered so an over-delivery can't push the order
			// past 100% and read as owing negative units.
			const total = ordered
				? Math.min(already + (Number(quantity) || 0), ordered)
				: already + (Number(quantity) || 0);

			return updateOrder(id, {
				receivedQuantity: total,
				receivedBatchIds: [...(order.receivedBatchIds || []), batchId].filter(Boolean),
				receivedDate: new Date().toISOString().slice(0, 10),
				status: ordered && total >= ordered ? "Received" : "Partially received",
			});
		},
		[orders, updateOrder]
	);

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
			receiveOrder,
			markSoldUnits,
			refresh: load,
			nextOrderNumber: () => nextOrderNumber(orders),
		}),
		[orders, loading, addOrder, updateOrder, removeOrder, receiveOrder, markSoldUnits, load]
	);

	return <PurchaseOrdersContext.Provider value={value}>{children}</PurchaseOrdersContext.Provider>;
}

export function usePurchaseOrders() {
	const ctx = React.useContext(PurchaseOrdersContext);
	if (!ctx) throw new Error("usePurchaseOrders must be used within a PurchaseOrdersProvider");
	return ctx;
}
