"use client";

// Shared client-side inventory state for the Inventory dashboard (business 2).
// No backend yet, so this is a plain in-memory React Context: adding a glass
// from the catalog table or from a batch, marking it sold, or logging a
// defect all flow through the same store so every inventory screen (cards,
// glasses table, batches, defects) stays in sync for the session. Not
// persisted — a reload resets to the seed data below.

import * as React from "react";

const InventoryContext = React.createContext(null);

function uid(prefix) {
	return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

function nextBatchNumber(batches) {
	const year = new Date().getFullYear();
	const prefix = `BN-${year}-`;
	// Based on the highest existing sequence, not the count, so a deleted
	// batch never causes the next auto-generated number to collide with one
	// still on record.
	const highest = batches.reduce((max, b) => {
		if (!b.batchNumber?.startsWith(prefix)) return max;
		const n = Number(b.batchNumber.slice(prefix.length));
		return Number.isFinite(n) && n > max ? n : max;
	}, 0);
	return `${prefix}${String(highest + 1).padStart(3, "0")}`;
}

// Derives the stock badge purely from quantity vs. reorder level so it can
// never drift out of sync with the numbers that produced it.
export function getStockStatus(item) {
	const stock = Number(item.stock) || 0;
	const reorder = Number(item.reorderLevel) || 0;
	if (stock <= 0) return "Out of stock";
	if (stock <= reorder) return "Low stock";
	return "In stock";
}

export function formatSpecs(item) {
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

const seedBatches = [
	{
		id: "batch_seed_1",
		batchNumber: "BN-2026-001",
		category: "Glasses",
		quantity: 300,
		unit: "Pieces",
		lensWidth: "58",
		bridgeWidth: "14",
		templeLength: "140",
		receivedDate: "2026-07-09",
		status: "Received",
		notes: "Quarterly sunglasses restock.",
		createdAt: "2026-07-01T09:00:00.000Z",
		updatedAt: "2026-07-09T09:00:00.000Z",
	},
	{
		id: "batch_seed_2",
		batchNumber: "BN-2026-002",
		category: "Spectacles",
		quantity: 150,
		unit: "Pairs",
		lensWidth: "",
		bridgeWidth: "",
		templeLength: "",
		sphereRight: "-1.50",
		sphereLeft: "-1.25",
		cylinderRight: "",
		cylinderLeft: "",
		axisRight: "",
		axisLeft: "",
		pd: "63",
		receivedDate: null,
		status: "Pending",
		notes: "Progressive lens reorder.",
		createdAt: "2026-08-01T09:00:00.000Z",
		updatedAt: "2026-08-01T09:00:00.000Z",
	},
];

const seedItems = [
	{
		id: "item_seed_1",
		sku: "RB-AV-001",
		model: "Aviator classic",
		brand: "Ray-Ban",
		category: "Sunglasses",
		gender: "Unisex",
		frameMaterial: "Metal",
		frameColor: "Gold",
		rimType: "Full rim",
		lensWidth: "58",
		bridgeWidth: "14",
		templeLength: "140",
		lensType: "Non-Rx",
		sphereRight: "",
		sphereLeft: "",
		cylinderRight: "",
		cylinderLeft: "",
		axisRight: "",
		axisLeft: "",
		addPower: "",
		pd: "",
		baseCurve: "",
		coating: "UV400",
		supplier: "Luxottica",
		batchId: "batch_seed_1",
		costPrice: "98.00",
		price: "154.00",
		stock: 312,
		reorderLevel: 40,
		sold: 58,
		notes: "",
		createdAt: "2026-07-09T10:00:00.000Z",
	},
	{
		id: "item_seed_2",
		sku: "ESL-PHD-014",
		model: "Progressive HD",
		brand: "Essilor",
		category: "Lens",
		gender: "Unisex",
		frameMaterial: "",
		frameColor: "",
		rimType: "",
		lensWidth: "",
		bridgeWidth: "",
		templeLength: "",
		lensType: "Progressive",
		sphereRight: "-1.50",
		sphereLeft: "-1.25",
		cylinderRight: "-0.50",
		cylinderLeft: "-0.75",
		axisRight: "90",
		axisLeft: "85",
		addPower: "+2.00",
		pd: "63",
		baseCurve: "6.0",
		coating: "Anti-reflective",
		supplier: "EssilorLuxottica",
		batchId: null,
		costPrice: "52.00",
		price: "89.50",
		stock: 48,
		reorderLevel: 25,
		sold: 112,
		notes: "",
		createdAt: "2026-06-20T10:00:00.000Z",
	},
	{
		id: "item_seed_3",
		sku: "RB-WF-207",
		model: "Wayfarer thin",
		brand: "Ray-Ban",
		category: "Frame",
		gender: "Men",
		frameMaterial: "Acetate",
		frameColor: "Tortoise",
		rimType: "Full rim",
		lensWidth: "50",
		bridgeWidth: "22",
		templeLength: "145",
		lensType: "Single vision",
		sphereRight: "",
		sphereLeft: "",
		cylinderRight: "",
		cylinderLeft: "",
		axisRight: "",
		axisLeft: "",
		addPower: "",
		pd: "",
		baseCurve: "",
		coating: "Scratch resistant",
		supplier: "Luxottica",
		batchId: null,
		costPrice: "84.00",
		price: "132.00",
		stock: 0,
		reorderLevel: 15,
		sold: 76,
		notes: "",
		createdAt: "2026-05-11T10:00:00.000Z",
	},
	{
		id: "item_seed_4",
		sku: "ZN-BLG-019",
		model: "Blue light guard",
		brand: "Zenni",
		category: "Lens",
		gender: "Unisex",
		frameMaterial: "",
		frameColor: "",
		rimType: "",
		lensWidth: "",
		bridgeWidth: "",
		templeLength: "",
		lensType: "Single vision",
		sphereRight: "-0.75",
		sphereLeft: "-0.75",
		cylinderRight: "",
		cylinderLeft: "",
		axisRight: "",
		axisLeft: "",
		addPower: "",
		pd: "61",
		baseCurve: "5.5",
		coating: "Blue light filter",
		supplier: "Zenni Optical",
		batchId: null,
		costPrice: "18.00",
		price: "42.00",
		stock: 204,
		reorderLevel: 30,
		sold: 39,
		notes: "",
		createdAt: "2026-07-28T10:00:00.000Z",
	},
];

const initialState = {
	items: seedItems,
	batches: seedBatches,
};

export function InventoryProvider({ children }) {
	const [state, setState] = React.useState(initialState);

	const addItem = React.useCallback((entry) => {
		const item = {
			id: uid("item"),
			createdAt: new Date().toISOString(),
			sold: 0,
			...entry,
		};
		setState((s) => ({ ...s, items: [item, ...s.items] }));
		return item;
	}, []);

	const updateItem = React.useCallback((id, patch) => {
		setState((s) => ({
			...s,
			items: s.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
		}));
	}, []);

	const removeItem = React.useCallback((id) => {
		setState((s) => ({ ...s, items: s.items.filter((it) => it.id !== id) }));
	}, []);

	const addBatch = React.useCallback((entry) => {
		const now = new Date().toISOString();
		const batch = {
			id: uid("batch"),
			status: "Pending",
			...entry,
			createdAt: now,
			updatedAt: now,
		};
		setState((s) => ({ ...s, batches: [batch, ...s.batches] }));
		return batch;
	}, []);

	// `updatedAt` is always stamped here, never taken from the caller — every
	// batch edit (status change, received date, etc.) should move it, and a
	// caller can't forget to bump it.
	const updateBatch = React.useCallback((id, patch) => {
		setState((s) => ({
			...s,
			batches: s.batches.map((b) =>
				b.id === id ? { ...b, ...patch, updatedAt: new Date().toISOString() } : b
			),
		}));
	}, []);

	const removeBatch = React.useCallback((id) => {
		setState((s) => ({ ...s, batches: s.batches.filter((b) => b.id !== id) }));
	}, []);

	// Selling a unit takes stock out of circulation and counts toward "sold".
	const markSold = React.useCallback((itemId, qty = 1) => {
		setState((s) => ({
			...s,
			items: s.items.map((it) =>
				it.id === itemId
					? {
							...it,
							stock: Math.max(0, (Number(it.stock) || 0) - qty),
							sold: (Number(it.sold) || 0) + qty,
						}
					: it
			),
		}));
	}, []);

	// Removes faulty units from sellable stock. The defect *record* itself
	// (model, batch, reason, review status) lives in Firestore via
	// defects-store.jsx — this only ever touches local stock.
	const markDefective = React.useCallback((itemId, qty = 1) => {
		setState((s) => ({
			...s,
			items: s.items.map((it) =>
				it.id === itemId ? { ...it, stock: Math.max(0, (Number(it.stock) || 0) - qty) } : it
			),
		}));
	}, []);

	const value = React.useMemo(
		() => ({
			items: state.items,
			batches: state.batches,
			addItem,
			updateItem,
			removeItem,
			addBatch,
			updateBatch,
			removeBatch,
			markSold,
			markDefective,
			nextBatchNumber: () => nextBatchNumber(state.batches),
		}),
		[state, addItem, updateItem, removeItem, addBatch, updateBatch, removeBatch, markSold, markDefective]
	);

	return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
}

export function useInventory() {
	const ctx = React.useContext(InventoryContext);
	if (!ctx) throw new Error("useInventory must be used within an InventoryProvider");
	return ctx;
}
