// One-off seed script for the Defects page's Firestore-backed "defects"
// collection (see lib/defects-store.jsx). Run once to give a fresh project
// some starting reports instead of starting from an empty Defects page.
//
// Usage:
//   node --env-file=.env.local scripts/seed-defects.mjs
//
// Safe to re-run — it skips any (itemModel, reason) pair that's already in
// the collection instead of writing a duplicate.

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
		"Missing NEXT_PUBLIC_FIREBASE_* env vars — run with: node --env-file=.env.local scripts/seed-defects.mjs"
	);
	process.exit(1);
}

const SEED_DEFECTS = [
	{
		itemModel: "Wayfarer thin",
		itemSku: "RB-WF-207",
		brand: "Ray-Ban",
		category: "Frame",
		batchNumber: "",
		quantity: 3,
		reason: "Frame hinge cracked in transit",
		status: "Open",
	},
	{
		itemModel: "Progressive HD",
		itemSku: "ESL-PHD-014",
		brand: "Essilor",
		category: "Lens",
		batchNumber: "",
		quantity: 2,
		reason: "Coating peeling at the edge",
		status: "Reviewed",
	},
];

async function main() {
	const app = initializeApp(firebaseConfig);
	const db = getFirestore(app);
	const cln = collection(db, "defects");

	const existingSnap = await getDocs(cln);
	const existing = new Set();
	existingSnap.forEach((doc) => {
		const data = doc.data();
		existing.add(`${data.itemModel}::${data.reason}`);
	});

	let added = 0;
	let skipped = 0;

	for (const defect of SEED_DEFECTS) {
		const key = `${defect.itemModel}::${defect.reason}`;
		if (existing.has(key)) {
			skipped++;
			continue;
		}
		await addDoc(cln, { ...defect, reportedAt: new Date() });
		existing.add(key);
		added++;
		console.log(`+ ${defect.itemModel} — ${defect.reason}`);
	}

	console.log(`\nDone — added ${added}, skipped ${skipped} already present.`);
	process.exit(0);
}

main().catch((error) => {
	console.error("Seed failed:", error);
	process.exit(1);
});
