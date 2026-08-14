// One-off seed script for the Inputs page's Firestore-backed "railLinks"
// collection (see lib/rail-links-store.jsx). Run once to give a fresh
// project some starting units/categories/colors/brands/coatings instead of
// starting from an empty Inputs page.
//
// Usage:
//   node --env-file=.env.local scripts/seed-rail-links.mjs
//
// Safe to re-run — it skips any (category, value) pair that's already in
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
		"Missing NEXT_PUBLIC_FIREBASE_* env vars — run with: node --env-file=.env.local scripts/seed-rail-links.mjs"
	);
	process.exit(1);
}

const SEED_DATA = {
	units: ["Pieces", "Pairs", "Sets", "Units", "Boxes"],
	categories: ["Sunglasses", "Spectacles", "Frame", "Lens", "Contact lens"],
	colors: [
		"Black",
		"Gold",
		"Silver",
		"Tortoise",
		"Brown",
		"Blue",
		"Red",
		"Clear",
		"White",
		"Gray",
		"Pink",
		"Green",
	],
	brands: [
		"Ray-Ban",
		"Oakley",
		"Warby Parker",
		"Essilor",
		"Zenni",
		"Luxottica",
		"Alcon",
		"Bausch & Lomb",
		"Johnson & Johnson",
		"CooperVision",
	],
	coatings: [
		"None",
		"UV400",
		"Anti-reflective",
		"Scratch resistant",
		"Blue light filter",
		"Polarized",
		"Photochromic",
	],
};

async function main() {
	const app = initializeApp(firebaseConfig);
	const db = getFirestore(app);
	const cln = collection(db, "railLinks");

	const existingSnap = await getDocs(cln);
	const existing = new Set();
	existingSnap.forEach((doc) => {
		const data = doc.data();
		existing.add(`${data.category}::${data.value}`);
	});

	let added = 0;
	let skipped = 0;

	for (const [category, values] of Object.entries(SEED_DATA)) {
		for (const value of values) {
			const key = `${category}::${value}`;
			if (existing.has(key)) {
				skipped++;
				continue;
			}
			await addDoc(cln, { category, value, createdAt: new Date() });
			existing.add(key);
			added++;
			console.log(`+ ${category}: ${value}`);
		}
	}

	console.log(`\nDone — added ${added}, skipped ${skipped} already present.`);
	process.exit(0);
}

main().catch((error) => {
	console.error("Seed failed:", error);
	process.exit(1);
});
