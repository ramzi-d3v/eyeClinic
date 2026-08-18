"use client";

// One document per sale, so "what was sold" is a real record rather than
// something inferred from counters. The item/batch counters (item.sold,
// batch.dispensed) still track running totals; this collection is the
// line-by-line history behind them — what left, when, how many, for how
// much. Same Context-provider shape as the other Firestore-backed stores.

import * as React from "react";
import {
	createDocumentWithId,
	newDocumentId,
	deleteDocument,
	fetchDocuments,
} from "@/firebase/databaseOperations";

const COLLECTION = "sales";

const SalesContext = React.createContext(null);

/** What the sale brought in — quantity × the price it went out at. */
export function saleTotal(sale) {
	return (Number(sale.quantity) || 0) * (Number(sale.unitPrice) || 0);
}

// Medication is the one category the Medication page sells under; anything
// else came off the optical side. Used to split the Sales tabs.
export function isMedicationSale(sale) {
	return sale.category === "Medication";
}

export function SalesProvider({ children }) {
	const [sales, setSales] = React.useState([]);
	const [loading, setLoading] = React.useState(true);

	const load = React.useCallback(async () => {
		setLoading(true);
		const { didSucceed, items } = await fetchDocuments(COLLECTION);
		if (didSucceed) setSales(items);
		setLoading(false);
	}, []);

	React.useEffect(() => {
		load();
	}, [load]);

	// Optimistic, matching inventory-store: the sale shows up the moment
	// it's recorded and is rolled back out if the write fails, so the page
	// never shows a sale that wasn't saved.
	const addSale = React.useCallback(async (entry) => {
		const now = new Date().toISOString();
		const docData = {
			soldAt: now.slice(0, 10),
			...entry,
			quantity: Number(entry.quantity) || 0,
			unitPrice: Number(entry.unitPrice) || 0,
			createdAt: now,
			updatedAt: now,
		};
		const docId = newDocumentId(COLLECTION);
		const sale = { ...docData, id: docId };
		setSales((prev) => [sale, ...prev]);

		const { didSucceed } = await createDocumentWithId(docData, COLLECTION, docId);
		if (!didSucceed) {
			setSales((prev) => prev.filter((s) => s.id !== docId));
			return { didSucceed: false };
		}
		return { didSucceed: true, sale };
	}, []);

	// Deleting a sale only removes the record of it — stock already moved
	// when it was sold and isn't put back, since the units physically left.
	const removeSale = React.useCallback(async (id) => {
		const { didSucceed } = await deleteDocument(COLLECTION, id);
		if (didSucceed) setSales((prev) => prev.filter((s) => s.id !== id));
		return { didSucceed };
	}, []);

	const value = React.useMemo(
		() => ({ sales, loading, addSale, removeSale, refresh: load }),
		[sales, loading, addSale, removeSale, load]
	);

	return <SalesContext.Provider value={value}>{children}</SalesContext.Provider>;
}

export function useSales() {
	const ctx = React.useContext(SalesContext);
	if (!ctx) throw new Error("useSales must be used within a SalesProvider");
	return ctx;
}
