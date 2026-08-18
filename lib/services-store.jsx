"use client";

// Shared state for the Services (Clinic) dashboard — appointments and patient records.
// Persisted to Firestore in collections "appointments" and "patients".

import * as React from "react";
import {
	createDocument,
	updateDocument,
	deleteDocument,
	fetchDocuments,
} from "@/firebase/databaseOperations";

const APPOINTMENTS_COLLECTION = "appointments";
const PATIENTS_COLLECTION = "patients";
const DOCTORS_COLLECTION = "doctors";

const ServicesContext = React.createContext(null);

export const APPOINTMENT_SERVICES = [
	"Eye exam",
	"Frame fitting",
];

export const APPOINTMENT_STATUSES = ["Scheduled", "Completed", "Cancelled", "No-show"];

export const DEFAULT_DOCTORS = [
	{
		id: "doc-1",
		name: "Dr. Alicia Ferrer",
		role: "Optometrist (OD)",
		specialty: "Comprehensive Eye Exams & Pediatric Vision",
		licenseNumber: "OD-84920",
		email: "alicia.ferrer@stthomas.clinic",
		phone: "340-555-0142",
		room: "Exam Room 1",
		availableDays: ["Monday", "Tuesday", "Thursday", "Friday"],
		status: "Active",
		notes: "Lead optometrist specializing in pediatric and geriatric vision assessment.",
	},
	{
		id: "doc-2",
		name: "Dr. Marcus Chen",
		role: "Ophthalmologist (MD)",
		specialty: "Cataract & Refractive Surgery",
		licenseNumber: "MD-32911",
		email: "marcus.chen@stthomas.clinic",
		phone: "340-555-0188",
		room: "Surgical Suite A",
		availableDays: ["Wednesday", "Friday"],
		status: "Active",
		notes: "Board-certified ophthalmic surgeon for advanced refractive procedures.",
	},
	{
		id: "doc-3",
		name: "Dr. Sophia Patel",
		role: "Optometrist (OD)",
		specialty: "Specialty Contact Lenses & Cornea",
		licenseNumber: "OD-91045",
		email: "sophia.patel@stthomas.clinic",
		phone: "340-555-0193",
		room: "Exam Room 2",
		availableDays: ["Monday", "Wednesday", "Saturday"],
		status: "Active",
		notes: "Specialist in scleral lenses, orthokeratology, and dry eye therapy.",
	},
	{
		id: "doc-4",
		name: "Dr. David Brooks",
		role: "Ophthalmologist (MD)",
		specialty: "Retinal Diseases & Glaucoma Care",
		licenseNumber: "MD-74129",
		email: "david.brooks@stthomas.clinic",
		phone: "340-555-0167",
		room: "Diagnostic Suite 3",
		availableDays: ["Tuesday", "Thursday"],
		status: "Active",
		notes: "Consultant for diabetic retinopathy, macular degeneration, and glaucoma management.",
	},
];

export function ServicesProvider({ children }) {
	const [appointments, setAppointments] = React.useState([]);
	const [patients, setPatients] = React.useState([]);
	const [doctors, setDoctors] = React.useState(DEFAULT_DOCTORS);
	const [loading, setLoading] = React.useState(true);

	const loadData = React.useCallback(async () => {
		setLoading(true);
		try {
			const [apptsRes, patientsRes, doctorsRes] = await Promise.all([
				fetchDocuments(APPOINTMENTS_COLLECTION),
				fetchDocuments(PATIENTS_COLLECTION),
				fetchDocuments(DOCTORS_COLLECTION),
			]);
			if (apptsRes.didSucceed) setAppointments(apptsRes.items || []);
			if (patientsRes.didSucceed) setPatients(patientsRes.items || []);
			if (doctorsRes.didSucceed && doctorsRes.items && doctorsRes.items.length > 0) {
				setDoctors(doctorsRes.items);
			} else {
				setDoctors(DEFAULT_DOCTORS);
			}
		} catch (error) {
			console.error("Error loading services data:", error);
		} finally {
			setLoading(false);
		}
	}, []);

	React.useEffect(() => {
		loadData();
	}, [loadData]);

	const addAppointment = React.useCallback(async (entry) => {
		const now = new Date().toISOString();
		const docData = {
			status: "Scheduled",
			...entry,
			createdAt: now,
			updatedAt: now,
		};
		const { didSucceed, docId } = await createDocument(docData, APPOINTMENTS_COLLECTION);
		if (!didSucceed) return { didSucceed: false };
		const newAppt = { ...docData, id: docId };
		setAppointments((prev) => [newAppt, ...prev]);
		return { didSucceed: true, appt: newAppt, docId };
	}, []);

	const updateAppointment = React.useCallback(async (id, patch) => {
		const fullPatch = { ...patch, updatedAt: new Date().toISOString() };
		const { didSucceed } = await updateDocument(APPOINTMENTS_COLLECTION, id, fullPatch);
		if (didSucceed) {
			setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, ...fullPatch } : a)));
		}
		return { didSucceed };
	}, []);

	const removeAppointment = React.useCallback(async (id) => {
		const { didSucceed } = await deleteDocument(APPOINTMENTS_COLLECTION, id);
		if (didSucceed) {
			setAppointments((prev) => prev.filter((a) => a.id !== id));
		}
		return { didSucceed };
	}, []);

	const addPatient = React.useCallback(async (entry) => {
		const now = new Date().toISOString();
		const docData = {
			...entry,
			createdAt: now,
			updatedAt: now,
		};
		const { didSucceed, docId } = await createDocument(docData, PATIENTS_COLLECTION);
		if (!didSucceed) return { didSucceed: false };
		const newPatient = { ...docData, id: docId };
		setPatients((prev) => [newPatient, ...prev]);
		return { didSucceed: true, patient: newPatient, docId };
	}, []);

	const updatePatient = React.useCallback(async (id, patch) => {
		const fullPatch = { ...patch, updatedAt: new Date().toISOString() };
		const { didSucceed } = await updateDocument(PATIENTS_COLLECTION, id, fullPatch);
		if (didSucceed) {
			setPatients((prev) => prev.map((p) => (p.id === id ? { ...p, ...fullPatch } : p)));
		}
		return { didSucceed };
	}, []);

	const removePatient = React.useCallback(async (id) => {
		const { didSucceed } = await deleteDocument(PATIENTS_COLLECTION, id);
		if (didSucceed) {
			setPatients((prev) => prev.filter((p) => p.id !== id));
		}
		return { didSucceed };
	}, []);

	const addDoctor = React.useCallback(async (entry) => {
		const now = new Date().toISOString();
		const docData = {
			status: "Active",
			...entry,
			createdAt: now,
			updatedAt: now,
		};
		const { didSucceed, docId } = await createDocument(docData, DOCTORS_COLLECTION);
		const newDoctor = { ...docData, id: didSucceed ? docId : `doc-${Date.now()}` };
		setDoctors((prev) => [newDoctor, ...prev]);
		return { didSucceed: true, doctor: newDoctor, docId: newDoctor.id };
	}, []);

	const updateDoctor = React.useCallback(async (id, patch) => {
		const fullPatch = { ...patch, updatedAt: new Date().toISOString() };
		const { didSucceed } = await updateDocument(DOCTORS_COLLECTION, id, fullPatch);
		setDoctors((prev) => prev.map((d) => (d.id === id ? { ...d, ...fullPatch } : d)));
		return { didSucceed: true };
	}, []);

	const removeDoctor = React.useCallback(async (id) => {
		const { didSucceed } = await deleteDocument(DOCTORS_COLLECTION, id);
		setDoctors((prev) => prev.filter((d) => d.id !== id));
		return { didSucceed: true };
	}, []);

	const value = React.useMemo(
		() => ({
			appointments,
			patients,
			doctors,
			loading,
			addAppointment,
			updateAppointment,
			removeAppointment,
			addPatient,
			updatePatient,
			removePatient,
			addDoctor,
			updateDoctor,
			removeDoctor,
			refresh: loadData,
		}),
		[
			appointments,
			patients,
			doctors,
			loading,
			addAppointment,
			updateAppointment,
			removeAppointment,
			addPatient,
			updatePatient,
			removePatient,
			addDoctor,
			updateDoctor,
			removeDoctor,
			loadData,
		]
	);

	return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}

export function useServices() {
	const ctx = React.useContext(ServicesContext);
	if (!ctx) throw new Error("useServices must be used within a ServicesProvider");
	return ctx;
}
