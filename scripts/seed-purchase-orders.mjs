// One-off seed script for the Purchase Orders page's Firestore-backed
// "purchaseOrders" collection (see lib/purchase-orders-store.jsx).
//
// Usage:
//   node --env-file=.env.local scripts/seed-purchase-orders.mjs
//
// Safe to re-run — it skips any orderNumber that's already in the
// collection instead of writing a duplicate.

import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore";

const firebaseConfig = {
	apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
	authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
	projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
	storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
	messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
	appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

if (!firebaseConfig.projectId) {
	console.error(
		"Missing NEXT_PUBLIC_FIREBASE_* env vars — run with: node --env-file=.env.local scripts/seed-purchase-orders.mjs"
	);
	process.exit(1);
}

// Dates are relative to "now" so the seeded set always contains a genuinely
// overdue order and a genuinely upcoming one, whenever it's run.
const day = 86400000;
const iso = (offsetDays) => new Date(Date.now() + offsetDays * day).toISOString().slice(0, 10);

const SEED_ORDERS = [
	{
		orderNumber: "PO-2026-001",
		supplier: "Luxottica",
		category: "Glasses",
		itemDescription: "Aviator classic — assorted colours",
		quantity: 300,
		unit: "Pieces",
		unitCost: 84,
		orderDate: iso(-40),
		expectedDate: iso(-12),
		status: "Received",
		storageLocationId: "",
		storageLocation: "",
		notes: "Quarterly sunglasses restock.",
	},
	{
		orderNumber: "PO-2026-002",
		supplier: "Essilor",
		category: "Lens",
		itemDescription: "Progressive HD lenses",
		quantity: 150,
		unit: "Pairs",
		unitCost: 52,
		orderDate: iso(-20),
		expectedDate: iso(-3),
		status: "Ordered",
		storageLocationId: "",
		storageLocation: "",
		notes: "Chased supplier — shipment delayed at customs.",
	},
	{
		orderNumber: "PO-2026-003",
		supplier: "Alcon",
		category: "Medication",
		itemDescription: "Tropicamide 1% eye drops",
		quantity: 120,
		unit: "Bottles",
		unitCost: 4.5,
		orderDate: iso(-6),
		expectedDate: iso(9),
		status: "Ordered",
		storageLocationId: "",
		storageLocation: "",
		notes: "Routine reorder for exam room stock.",
	},
	{
		orderNumber: "PO-2026-004",
		supplier: "Zenni Optical",
		category: "Frame",
		itemDescription: "Blue light guard frames",
		quantity: 80,
		unit: "Pieces",
		unitCost: 18,
		orderDate: null,
		expectedDate: iso(21),
		status: "Draft",
		storageLocationId: "",
		storageLocation: "",
		notes: "Awaiting sign-off on budget.",
	},
];

async function main() {
	const app = initializeApp(firebaseConfig);
	const db = getFirestore(app);
	const cln = collection(db, "purchaseOrders");

	const existingSnap = await getDocs(cln);
	const existing = new Set();
	existingSnap.forEach((doc) => existing.add(doc.data().orderNumber));

	let added = 0;
	let skipped = 0;

	for (const order of SEED_ORDERS) {
		if (existing.has(order.orderNumber)) {
			skipped++;
			continue;
		}
		const now = new Date();
		await addDoc(cln, { ...order, createdAt: now, updatedAt: now });
		existing.add(order.orderNumber);
		added++;
		console.log(`+ ${order.orderNumber} — ${order.supplier} (${order.status})`);
	}

	console.log(`\nDone — added ${added}, skipped ${skipped} already present.`);
	process.exit(0);
}

main().catch((error) => {
	console.error("Seed failed:", error);
	process.exit(1);
});
