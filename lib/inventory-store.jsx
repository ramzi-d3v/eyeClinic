"use client";

// Shared inventory state for the Shop/Inventory dashboard, persisted to Firestore.
// Manages inventoryBatches and inventoryItems collections with real-time optimistic
// updates and Firestore synchronization.

import * as React from "react";
import {
	createDocumentWithId,
	newDocumentId,
	updateDocument,
	deleteDocument,
	fetchDocuments,
} from "@/firebase/databaseOperations";

const BATCHES_COLLECTION = "inventoryBatches";
const ITEMS_COLLECTION = "inventoryItems";

const InventoryContext = React.createContext(null);

// Fixed product taxonomy — mirrors the three category pages under /shop
// (Glasses, Frame, Spectacles; see shop-catalog-shared.jsx's
// ITEM_TAG_SOURCES) and the categoryFilter each one renders with. Batches
// and items are always one of these three, so pickers use this closed set
// instead of the general-purpose "categories" master list, which can hold
// anything (e.g. "Medication") and would otherwise let a batch/item get
// tagged with a category none of the three pages ever filter for.
export const PRODUCT_CATEGORIES = [
	{ value: "Sunglasses", label: "Glasses" },
	{ value: "Frame", label: "Frames" },
	{ value: "Spectacles", label: "Spectacles" },
];

// A batch's own form already carries everything a catalog entry needs
// (model, quantity, brand, pricing, …) — this derives the fields for a
// linked item straight from the batch doc instead of asking every caller
// to repeat them. `itemType` is passed in separately because one batch can
// now register a product under more than one of the three fixed types
// (see PRODUCT_CATEGORIES / the "Items" select in AddBatchDialog).
//
// `category` on the item is deliberately kept distinct from `itemType`:
// `itemType` is the fixed Sunglasses/Frame/Spectacles value that decides
// which /shop page the product shows up on; `category` is the batch's own
// dynamic, admin-managed category (from Input Manager — could be anything,
// e.g. "Designer", "Kids"). Collapsing the two into one field would mean
// the real category never survives past the batch it came from, which is
// exactly the mix-up the dashboard's Category Breakdown and the Sales page
// used to show.
export function productFieldsForBatch(batch, itemType) {
	return {
		model: batch.modelName || batch.batchNumber || "",
		category: itemType,
		productCategory: batch.category || "",
		brand: batch.brand || "",
		supplier: batch.supplier || "",
		stock: Number(batch.quantity) || 0,
		reorderLevel: 0,
		costPrice: batch.buyingPrice ?? 0,
		price: batch.sellingPrice ?? 0,
		frameColor: batch.color || "",
		coating: batch.coated || "",
		storageLocationId: batch.storageLocationId || "",
		notes: batch.notes || "",
	};
}

export function nextBatchNumber(batches = []) {
	const year = new Date().getFullYear();
	const prefix = `BN-${year}-`;
	const highest = batches.reduce((max, b) => {
		if (!b.batchNumber?.startsWith(prefix)) return max;
		const n = Number(b.batchNumber.slice(prefix.length));
		return Number.isFinite(n) && n > max ? n : max;
	}, 0);
	return `${prefix}${String(highest + 1).padStart(3, "0")}`;
}

// Derives the stock badge purely from quantity vs. reorder level
export function getStockStatus(item) {
	if (!item) return "Unknown";
	const stock = Number(item.stock) || 0;
	const reorder = Number(item.reorderLevel) || 0;
	if (stock <= 0) return "Out of stock";
	if (stock <= (reorder || 5)) return "Low stock";
	return "In stock";
}

export function formatSpecs(item) {
	if (!item) return "—";
	if (item.category === "Lens" || item.category === "Contact lens") {
		const r = item.sphereRight ? `R ${item.sphereRight}` : null;
		const l = item.sphereLeft ? `L ${item.sphereLeft}` : null;
		const parts = [r, l].filter(Boolean);
		return parts.length ? `SPH ${parts.join(" / ")}` : item.lensType || "—";
	}
	if (item.lensWidth || item.bridgeWidth || item.templeLength) {
		return `${item.lensWidth || "–"}-${item.bridgeWidth || "–"}-${item.templeLength || "–"} mm`;
	}
	return "—";
}

export function InventoryProvider({ children }) {
	const [items, setItems] = React.useState([]);
	const [batches, setBatches] = React.useState([]);
	const [loading, setLoading] = React.useState(true);

	const loadData = React.useCallback(async () => {
		setLoading(true);
		try {
			const [itemsRes, batchesRes] = await Promise.all([
				fetchDocuments(ITEMS_COLLECTION),
				fetchDocuments(BATCHES_COLLECTION),
			]);
			if (itemsRes.didSucceed) setItems(itemsRes.items || []);
			if (batchesRes.didSucceed) setBatches(batchesRes.items || []);
		} catch (error) {
			console.error("Error loading inventory data:", error);
		} finally {
			setLoading(false);
		}
	}, []);

	React.useEffect(() => {
		loadData();
	}, [loadData]);

	// Writes are optimistic: the row goes into state before the Firestore
	// round trip, so the Items / Glasses / Frames / Spectacles tables and
	// their counts update the instant you save. The document id is minted
	// locally up front, so the row carries its real id from the start and
	// related records can link to it immediately. A failed write rolls the
	// row back out again rather than leaving a ghost in the table.
	const addItem = React.useCallback(async (entry) => {
		const now = new Date().toISOString();
		const docData = {
			...entry,
			stock: Number(entry.stock) || 0,
			sold: Number(entry.sold) || 0,
			createdAt: now,
			updatedAt: now,
		};
		const docId = newDocumentId(ITEMS_COLLECTION);
		const newItem = { ...docData, id: docId };

		setItems((prev) => [newItem, ...prev]);

		const { didSucceed } = await createDocumentWithId(docData, ITEMS_COLLECTION, docId);
		if (!didSucceed) {
			setItems((prev) => prev.filter((it) => it.id !== docId));
			return { didSucceed: false };
		}
		return { didSucceed: true, item: newItem };
	}, []);

	const updateItem = React.useCallback(async (id, patch) => {
		const fullPatch = { ...patch, updatedAt: new Date().toISOString() };
		let previous;
		setItems((prev) =>
			prev.map((it) => {
				if (it.id !== id) return it;
				previous = it;
				return { ...it, ...fullPatch };
			})
		);

		const { didSucceed } = await updateDocument(ITEMS_COLLECTION, id, fullPatch);
		if (!didSucceed && previous) {
			setItems((prev) => prev.map((it) => (it.id === id ? previous : it)));
		}
		return { didSucceed };
	}, []);

	const removeItem = React.useCallback(async (id) => {
		const { didSucceed } = await deleteDocument(ITEMS_COLLECTION, id);
		if (didSucceed) {
			setItems((prev) => prev.filter((it) => it.id !== id));
		}
		return { didSucceed };
	}, []);

	// Pass `itemCategory` (one of PRODUCT_CATEGORIES) to register the batch's
	// product at the same time. Both rows are pushed into state in one go
	// before either write leaves the browser, so the new batch and its
	// catalog entry surface together — the batch on Batches, the product on
	// Items and on its own category page — without waiting on the network.
	const addBatch = React.useCallback(async (entry, { itemCategory } = {}) => {
		const now = new Date().toISOString();
		const batchDoc = {
			status: "In transit",
			...entry,
			quantity: Number(entry.quantity) || 0,
			createdAt: now,
			updatedAt: now,
		};
		const batchId = newDocumentId(BATCHES_COLLECTION);
		const newBatch = { ...batchDoc, id: batchId };
		setBatches((prev) => [newBatch, ...prev]);

		let itemId = null;
		let itemDoc = null;
		if (itemCategory) {
			itemDoc = {
				...productFieldsForBatch(batchDoc, itemCategory),
				batchId,
				sold: 0,
				createdAt: now,
				updatedAt: now,
			};
			itemId = newDocumentId(ITEMS_COLLECTION);
			setItems((prev) => [{ ...itemDoc, id: itemId }, ...prev]);
		}

		const [batchResult, itemResult] = await Promise.all([
			createDocumentWithId(batchDoc, BATCHES_COLLECTION, batchId),
			itemDoc
				? createDocumentWithId(itemDoc, ITEMS_COLLECTION, itemId)
				: Promise.resolve({ didSucceed: true }),
		]);

		if (!batchResult.didSucceed) {
			setBatches((prev) => prev.filter((b) => b.id !== batchId));
			if (itemId) setItems((prev) => prev.filter((i) => i.id !== itemId));
			return { didSucceed: false };
		}
		// The batch landed but its product didn't — drop the product row so
		// the tables don't show stock that was never actually recorded.
		if (itemId && !itemResult.didSucceed) {
			setItems((prev) => prev.filter((i) => i.id !== itemId));
		}

		return { didSucceed: true, batch: newBatch, docId: batchId, itemId };
	}, []);

	const updateBatch = React.useCallback(async (id, patch) => {
		const fullPatch = { ...patch, updatedAt: new Date().toISOString() };
		let previous;
		setBatches((prev) =>
			prev.map((b) => {
				if (b.id !== id) return b;
				previous = b;
				return { ...b, ...fullPatch };
			})
		);

		const { didSucceed } = await updateDocument(BATCHES_COLLECTION, id, fullPatch);
		if (!didSucceed && previous) {
			setBatches((prev) => prev.map((b) => (b.id === id ? previous : b)));
		}
		return { didSucceed };
	}, []);

	const removeBatch = React.useCallback(async (id) => {
		const { didSucceed } = await deleteDocument(BATCHES_COLLECTION, id);
		if (didSucceed) {
			setBatches((prev) => prev.filter((b) => b.id !== id));
		}
		return { didSucceed };
	}, []);

	const markSold = React.useCallback(async (itemId, qty = 1) => {
		const current = items.find((i) => i.id === itemId);
		if (!current) return { didSucceed: false };
		const newStock = Math.max(0, (Number(current.stock) || 0) - qty);
		const newSold = (Number(current.sold) || 0) + qty;
		return updateItem(itemId, { stock: newStock, sold: newSold });
	}, [items, updateItem]);

	const markDefective = React.useCallback(async (itemId, qty = 1) => {
		const current = items.find((i) => i.id === itemId);
		if (!current) return { didSucceed: false };
		const newStock = Math.max(0, (Number(current.stock) || 0) - qty);
		return updateItem(itemId, { stock: newStock });
	}, [items, updateItem]);

	// Draws units off the batch they came from once they've left stock, so
	// the batch document itself records how much of the shipment is left
	// rather than sitting at the quantity it arrived with forever. Mirrors
	// the medication store: `quantity` is what remains, `dispensed` and
	// `defective` are what's gone, so remaining + gone always reconstructs
	// the original delivery.
	//
	// Takes the total for the whole sale in one call rather than one call
	// per item: a merged row spans several item entries that all share this
	// batch, and firing a write per entry would have each one read the same
	// pre-sale quantity and overwrite the others.
	const drawDownBatch = React.useCallback(
		async (batchId, { sold = 0, defective = 0 } = {}) => {
			const take = (Number(sold) || 0) + (Number(defective) || 0);
			if (!batchId || take <= 0) return { didSucceed: false };
			const batch = batches.find((b) => b.id === batchId);
			if (!batch) return { didSucceed: false };

			const patch = { quantity: Math.max(0, (Number(batch.quantity) || 0) - take) };
			if (sold) patch.dispensed = (Number(batch.dispensed) || 0) + Number(sold);
			if (defective) patch.defective = (Number(batch.defective) || 0) + Number(defective);

			return updateBatch(batchId, patch);
		},
		[batches, updateBatch]
	);

	const value = React.useMemo(
		() => ({
			items,
			batches,
			loading,
			addItem,
			updateItem,
			removeItem,
			addBatch,
			updateBatch,
			removeBatch,
			markSold,
			markDefective,
			drawDownBatch,
			refresh: loadData,
			nextBatchNumber: () => nextBatchNumber(batches),
		}),
		[items, batches, loading, addItem, updateItem, removeItem, addBatch, updateBatch, removeBatch, markSold, markDefective, drawDownBatch, loadData]
	);

	return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
	const ctx = React.useContext(InventoryContext);
	if (!ctx) throw new Error("useInventory must be used within an InventoryProvider");
	return ctx;
}
