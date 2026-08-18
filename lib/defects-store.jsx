"use client";

// Shared defect-report state, persisted to Firestore. Same Context-provider
// shape as the other Firestore-backed stores (storage-locations-store.jsx,
// medication-batches-store.jsx). Kept separate from inventory-store.jsx
// (which still owns items/batches locally) because a defect is its own
// record with a review workflow — logging one only *reads* the item/batch
// it's against, denormalizing what it needs (model, brand, batch number) so
// the Defects page never has to join back into local state to render.

import * as React from "react";
import {
	createDocument,
	updateDocument,
	deleteDocument,
	fetchDocuments,
} from "@/firebase/databaseOperations";

const COLLECTION = "defects";

export const DEFECT_STAGES = ["Open", "Reviewed", "Resolved"];

const DefectsContext = React.createContext(null);

export function DefectsProvider({ children }) {
	const [defects, setDefects] = React.useState([]);
	const [loading, setLoading] = React.useState(true);

	const load = React.useCallback(async () => {
		setLoading(true);
		const { didSucceed, items } = await fetchDocuments(COLLECTION);
		if (didSucceed) setDefects(items);
		setLoading(false);
	}, []);

	React.useEffect(() => {
		load();
	}, [load]);

	// Writes to Firestore first and only updates local state on success, so a
	// failed write doesn't leave a defect on screen that was never saved.
	const addDefect = React.useCallback(async (entry) => {
		const now = new Date();
		const doc = { status: "Open", ...entry, reportedAt: now };
		const { didSucceed, docId } = await createDocument(doc, COLLECTION);
		if (!didSucceed) return { didSucceed: false };
		const defect = { ...doc, id: docId };
		setDefects((prev) => [defect, ...prev]);
		return { didSucceed: true, defect };
	}, []);

	const updateDefect = React.useCallback(async (id, patch) => {
		const { didSucceed } = await updateDocument(COLLECTION, id, patch);
		if (didSucceed) {
			setDefects((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
		}
		return { didSucceed };
	}, []);

	const removeDefect = React.useCallback(async (id) => {
		const { didSucceed } = await deleteDocument(COLLECTION, id);
		if (didSucceed) {
			setDefects((prev) => prev.filter((d) => d.id !== id));
		}
		return { didSucceed };
	}, []);

	const value = React.useMemo(
		() => ({ defects, loading, addDefect, updateDefect, removeDefect, refresh: load }),
		[defects, loading, addDefect, updateDefect, removeDefect, load]
	);

	return <DefectsContext.Provider value={value}>{children}</DefectsContext.Provider>;
}

export function useDefects() {
	const ctx = React.useContext(DefectsContext);
	if (!ctx) throw new Error("useDefects must be used within a DefectsProvider");
	return ctx;
}
