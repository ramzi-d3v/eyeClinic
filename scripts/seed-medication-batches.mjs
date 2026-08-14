// One-off seed script for the Batch Medication page's Firestore-backed
// "medicationBatches" collection (see lib/medication-batches-store.jsx).
// Run once to give a fresh project some starting batches instead of
// starting from an empty Batch Medication page.
//
// Usage:
//   node --env-file=.env.local scripts/seed-medication-batches.mjs
//
// Safe to re-run — it skips any batchNumber that's already in the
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
		"Missing NEXT_PUBLIC_FIREBASE_* env vars — run with: node --env-file=.env.local scripts/seed-medication-batches.mjs"
	);
	process.exit(1);
}

const SEED_BATCHES = [
	{
		batchNumber: "MED-2026-001",
		drugName: "Tropicamide",
		form: "Eye drops",
		dosage: "1%",
		quantity: 120,
		unit: "Bottles",
		costPrice: "4.50",
		price: "9.00",
		expiryDate: "2027-03-01",
		receivedDate: "2026-07-15",
		status: "Received",
		supplier: "Alcon",
		storageLocationId: "",
		storageLocation: "",
		notes: "Pupil dilation drops for exams.",
	},
	{
		batchNumber: "MED-2026-002",
		drugName: "Chloramphenicol",
		form: "Ointment",
		dosage: "1%",
		quantity: 60,
		unit: "Tubes",
		costPrice: "6.20",
		price: "11.50",
		expiryDate: "2026-09-20",
		receivedDate: null,
		status: "Pending",
		supplier: "Bausch & Lomb",
		storageLocationId: "",
		storageLocation: "",
		notes: "Antibiotic ointment reorder.",
	},
];

async function main() {
	const app = initializeApp(firebaseConfig);
	const db = getFirestore(app);
	const cln = collection(db, "medicationBatches");

	const existingSnap = await getDocs(cln);
	const existing = new Set();
	existingSnap.forEach((doc) => existing.add(doc.data().batchNumber));

	let added = 0;
	let skipped = 0;

	for (const batch of SEED_BATCHES) {
		if (existing.has(batch.batchNumber)) {
			skipped++;
			continue;
		}
		const now = new Date();
		await addDoc(cln, { ...batch, createdAt: now, updatedAt: now });
		existing.add(batch.batchNumber);
		added++;
		console.log(`+ ${batch.batchNumber} — ${batch.drugName}`);
	}

	console.log(`\nDone — added ${added}, skipped ${skipped} already present.`);
	process.exit(0);
}

main().catch((error) => {
	console.error("Seed failed:", error);
	process.exit(1);
});
