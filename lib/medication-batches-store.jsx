"use client";

// Shared medication-batch state — the second half of the Batches section,
// alongside the glasses batches in inventory-store.jsx. Persisted to
// Firestore via firebase/databaseOperations.js, same Context-provider shape
// as storage-locations-store.jsx. Kept as its own store (not folded into
// inventory-store) because a medication batch is one self-contained stock
// entry — there's no separate "items" table the way glasses batches fan out
// into individual product lines.

import * as React from "react";
import {
	createDocument,
	updateDocument,
	deleteDocument,
	fetchDocuments,
} from "@/firebase/databaseOperations";

const COLLECTION = "medicationBatches";

const MedicationBatchesContext = React.createContext(null);

function nextBatchNumber(batches) {
	const year = new Date().getFullYear();
	const prefix = `MED-${year}-`;
	const highest = batches.reduce((max, b) => {
		if (!b.batchNumber?.startsWith(prefix)) return max;
		const n = Number(b.batchNumber.slice(prefix.length));
		return Number.isFinite(n) && n > max ? n : max;
	}, 0);
	return `${prefix}${String(highest + 1).padStart(3, "0")}`;
}

export function getExpiryStatus(batch) {
	if (!batch.expiryDate) return "No expiry set";
	const days = Math.ceil((new Date(batch.expiryDate) - new Date()) / 86400000);
	if (days < 0) return "Expired";
	if (days <= 30) return "Expiring soon";
	return "Good";
}

export function MedicationBatchesProvider({ children }) {
	const [batches, setBatches] = React.useState([]);
	const [loading, setLoading] = React.useState(true);

	const load = React.useCallback(async () => {
		setLoading(true);
		const { didSucceed, items } = await fetchDocuments(COLLECTION);
		if (didSucceed) setBatches(items);
		setLoading(false);
	}, []);

	React.useEffect(() => {
		load();
	}, [load]);

	// Writes to Firestore first and only updates local state on success, so a
	// failed write doesn't leave a batch on screen that was never saved.
	const addBatch = React.useCallback(async (entry) => {
		const now = new Date();
		const doc = { status: "Pending", ...entry, createdAt: now, updatedAt: now };
		const { didSucceed, docId } = await createDocument(doc, COLLECTION);
		if (!didSucceed) return { didSucceed: false };
		const batch = { ...doc, id: docId };
		setBatches((prev) => [batch, ...prev]);
		return { didSucceed: true, batch };
	}, []);

	// `updatedAt` is always stamped here, never taken from the caller — every
	// batch edit (status change, received date, etc.) should move it, and a
	// caller can't forget to bump it.
	const updateBatch = React.useCallback(async (id, patch) => {
		const fullPatch = { ...patch, updatedAt: new Date() };
		const { didSucceed } = await updateDocument(COLLECTION, id, fullPatch);
		if (didSucceed) {
			setBatches((prev) => prev.map((b) => (b.id === id ? { ...b, ...fullPatch } : b)));
		}
		return { didSucceed };
	}, []);

	const removeBatch = React.useCallback(async (id) => {
		const { didSucceed } = await deleteDocument(COLLECTION, id);
		if (didSucceed) {
			setBatches((prev) => prev.filter((b) => b.id !== id));
		}
		return { didSucceed };
	}, []);

	// Dispensing/selling units off a received batch — quantity goes down,
	// `dispensed` goes up by the same amount, so the batch's own record
	// always shows what it started with. This is the only way stock leaves
	// Medication: there's no separate "add" on the stock page, only Batch
	// Medication brings units in.
	const markSold = React.useCallback(
		async (id, qty = 1) => {
			const batch = batches.find((b) => b.id === id);
			if (!batch) return { didSucceed: false };
			const take = Math.max(0, Math.min(qty, Number(batch.quantity) || 0));
			if (take <= 0) return { didSucceed: false };
			return updateBatch(id, {
				quantity: (Number(batch.quantity) || 0) - take,
				dispensed: (Number(batch.dispensed) || 0) + take,
			});
		},
		[batches, updateBatch]
	);

	const value = React.useMemo(
		() => ({
			batches,
			loading,
			addBatch,
			updateBatch,
			removeBatch,
			markSold,
			refresh: load,
			nextBatchNumber: () => nextBatchNumber(batches),
		}),
		[batches, loading, addBatch, updateBatch, removeBatch, markSold, load]
	);

	return (
		<MedicationBatchesContext.Provider value={value}>{children}</MedicationBatchesContext.Provider>
	);
}

export function useMedicationBatches() {
	const ctx = React.useContext(MedicationBatchesContext);
	if (!ctx)
		throw new Error("useMedicationBatches must be used within a MedicationBatchesProvider");
	return ctx;
}
