"use client";

// Shared client-side state for the Services (business 1) dashboard —
// appointments and clinical/patient records. Mirrors the shape of
// inventory-store.jsx (same in-memory Context pattern) so the two stay
// consistent, but kept separate on purpose: appointments/records are not
// inventory concerns. Not persisted — a reload resets to the seed data below.

import * as React from "react";

const ServicesContext = React.createContext(null);

function uid(prefix) {
	return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export const APPOINTMENT_SERVICES = [
	"Eye exam",
	"Contact lens fitting",
	"Frame fitting",
	"Follow-up",
	"LASIK consult",
	"Pediatric exam",
];

export const APPOINTMENT_STATUSES = ["Scheduled", "Completed", "Cancelled", "No-show"];

const seedAppointments = [
	{
		id: "appt_seed_1",
		patientName: "Maria Gonzalez",
		phone: "340-555-0114",
		service: "Eye exam",
		optometrist: "Dr. Alicia Ferrer",
		date: "2026-08-09",
		time: "09:30",
		status: "Scheduled",
		notes: "Annual checkup, wears progressives.",
		createdAt: "2026-08-01T10:00:00.000Z",
	},
	{
		id: "appt_seed_2",
		patientName: "James Brewster",
		phone: "340-555-0192",
		service: "Contact lens fitting",
		optometrist: "Dr. Alicia Ferrer",
		date: "2026-08-09",
		time: "11:00",
		status: "Scheduled",
		notes: "First-time contact lens wearer.",
		createdAt: "2026-08-02T10:00:00.000Z",
	},
	{
		id: "appt_seed_3",
		patientName: "Denise Callwood",
		phone: "340-555-0166",
		service: "Follow-up",
		optometrist: "Dr. Marcus Reyes",
		date: "2026-08-07",
		time: "14:00",
		status: "Completed",
		notes: "Post-LASIK 1 week check.",
		createdAt: "2026-07-28T10:00:00.000Z",
	},
];

const seedPatients = [
	{
		id: "patient_seed_1",
		name: "Maria Gonzalez",
		dob: "1986-04-12",
		phone: "340-555-0114",
		lastVisit: "2026-02-14",
		sphereRight: "-1.75",
		sphereLeft: "-1.50",
		cylinderRight: "-0.50",
		cylinderLeft: "-0.25",
		axisRight: "95",
		axisLeft: "80",
		pd: "62",
		allergies: "None known",
		notes: "Prefers thin high-index lenses.",
		createdAt: "2025-02-14T10:00:00.000Z",
	},
	{
		id: "patient_seed_2",
		name: "James Brewster",
		dob: "1994-11-02",
		phone: "340-555-0192",
		lastVisit: "2026-08-09",
		sphereRight: "-2.25",
		sphereLeft: "-2.00",
		cylinderRight: "",
		cylinderLeft: "",
		axisRight: "",
		axisLeft: "",
		pd: "64",
		allergies: "Latex",
		notes: "New patient, first contact lens fitting today.",
		createdAt: "2026-08-09T09:00:00.000Z",
	},
];

const initialState = {
	appointments: seedAppointments,
	patients: seedPatients,
};

export function ServicesProvider({ children }) {
	const [state, setState] = React.useState(initialState);

	const addAppointment = React.useCallback((entry) => {
		const appt = { id: uid("appt"), createdAt: new Date().toISOString(), status: "Scheduled", ...entry };
		setState((s) => ({ ...s, appointments: [appt, ...s.appointments] }));
		return appt;
	}, []);

	const updateAppointment = React.useCallback((id, patch) => {
		setState((s) => ({
			...s,
			appointments: s.appointments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
		}));
	}, []);

	const removeAppointment = React.useCallback((id) => {
		setState((s) => ({ ...s, appointments: s.appointments.filter((a) => a.id !== id) }));
	}, []);

	const addPatient = React.useCallback((entry) => {
		const patient = { id: uid("patient"), createdAt: new Date().toISOString(), ...entry };
		setState((s) => ({ ...s, patients: [patient, ...s.patients] }));
		return patient;
	}, []);

	const updatePatient = React.useCallback((id, patch) => {
		setState((s) => ({
			...s,
			patients: s.patients.map((p) => (p.id === id ? { ...p, ...patch } : p)),
		}));
	}, []);

	const removePatient = React.useCallback((id) => {
		setState((s) => ({ ...s, patients: s.patients.filter((p) => p.id !== id) }));
	}, []);

	const value = React.useMemo(
		() => ({
			appointments: state.appointments,
			patients: state.patients,
			addAppointment,
			updateAppointment,
			removeAppointment,
			addPatient,
			updatePatient,
			removePatient,
		}),
		[state, addAppointment, updateAppointment, removeAppointment, addPatient, updatePatient, removePatient]
	);

	return <ServicesContext.Provider value={value}>{children}</ServicesContext.Provider>;
}

export function useServices() {
	const ctx = React.useContext(ServicesContext);
	if (!ctx) throw new Error("useServices must be used within a ServicesProvider");
	return ctx;
}
