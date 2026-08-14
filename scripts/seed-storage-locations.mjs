// One-off seed script for the Storage page's Firestore-backed
// "storageLocations" collection (see lib/storage-locations-store.jsx). Run
// once to give a fresh project some starting rooms/shelves instead of
// starting from an empty Storage page.
//
// Usage:
//   node --env-file=.env.local scripts/seed-storage-locations.mjs
//
// Safe to re-run — it skips any (room, shelf) pair that's already in the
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
		"Missing NEXT_PUBLIC_FIREBASE_* env vars — run with: node --env-file=.env.local scripts/seed-storage-locations.mjs"
	);
	process.exit(1);
}

const SEED_LOCATIONS = [
	{ room: "Main Warehouse", shelf: "A1", notes: "" },
	{ room: "Main Warehouse", shelf: "A2", notes: "" },
	{ room: "Main Warehouse", shelf: "A3", notes: "Overflow frames" },
	{ room: "Optical Storeroom", shelf: "B1", notes: "" },
	{ room: "Optical Storeroom", shelf: "B2", notes: "Contact lenses" },
	{ room: "Cold Storage", shelf: "C1", notes: "Solutions and drops" },
	{ room: "Reception Cabinet", shelf: "R1", notes: "Display stock" },
];

async function main() {
	const app = initializeApp(firebaseConfig);
	const db = getFirestore(app);
	const cln = collection(db, "storageLocations");

	const existingSnap = await getDocs(cln);
	const existing = new Set();
	existingSnap.forEach((doc) => {
		const data = doc.data();
		existing.add(`${data.room}::${data.shelf}`);
	});

	let added = 0;
	let skipped = 0;

	for (const location of SEED_LOCATIONS) {
		const key = `${location.room}::${location.shelf}`;
		if (existing.has(key)) {
			skipped++;
			continue;
		}
		await addDoc(cln, { ...location, createdAt: new Date() });
		existing.add(key);
		added++;
		console.log(`+ ${location.room} — ${location.shelf}`);
	}

	console.log(`\nDone — added ${added}, skipped ${skipped} already present.`);
	process.exit(0);
}

main().catch((error) => {
	console.error("Seed failed:", error);
	process.exit(1);
});
