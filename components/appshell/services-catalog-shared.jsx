"use client";

// Catalog trees for the Services dashboard, one per section — mirrors
// the actual pages in the Services router.

import * as React from "react";
import { APPOINTMENT_SERVICES, useServices } from "@/lib/services-store";

// Dashboard section catalog — only Dashboard Overview
export const dashboardCatalogTree = [
	{ title: "Dashboard Overview", path: "/services" },
];

// Doctors section catalog
export const doctorsCatalogTree = [
	{
		title: "Doctors & Staff",
		path: "/services/doctors",
	},
];

// Clinical Records section catalog
export const recordsCatalogTree = [
	{
		title: "Patient Records",
		path: "/services/records",
	},
];

const serviceSlug = (service) => service.toLowerCase().replace(/\s+/g, "-");

// Appointments section catalog — "By service" children are derived from
// APPOINTMENT_SERVICES instead of a hand-kept list, so a new service added
// there shows up in the nav on its own.
export const appointmentsCatalogTree = [
	{
		title: "Appointments",
		path: "/services/appointments",
	},
	{
		title: "By service",
		path: "/services/appointments",
		defaultOpen: true,
		children: APPOINTMENT_SERVICES.map((service) => ({
			title: service,
			path: `/services/appointments/by-service/${serviceSlug(service)}`,
		})),
	},
];

// Reports section catalog — the page itself 404s (feature not built yet),
// kept only so ReportsSidebar has something to render if it's ever wired up.
export const reportsCatalogTree = [
	{
		title: "Reports & Analytics",
		path: "/services/reports",
	},
];

// Each sidebar gets its own tag hook, built from that folder's own data —
// not one static list reused everywhere. A tag always links to a real page
// and its count always comes from that page's own data source.

// Appointments folder (+ Dashboard, as a general summary) — one tag per
// service, counted from actual appointments.
export function useAppointmentsCatalogTags() {
	const { appointments } = useServices();

	return React.useMemo(
		() =>
			APPOINTMENT_SERVICES.map((service) => ({
				title: service,
				path: `/services/appointments/by-service/${serviceSlug(service)}`,
				count: appointments.filter((a) => a.service === service).length,
			})),
		[appointments]
	);
}

const DOCTOR_STATUSES = ["Active", "On Leave", "Inactive"];

// Doctors folder — one tag per staff status, so the breakdown is specific to
// doctors instead of the appointment catalog.
export function useDoctorsCatalogTags() {
	const { doctors } = useServices();

	return React.useMemo(
		() =>
			DOCTOR_STATUSES.map((status) => ({
				title: status,
				path: "/services/doctors",
				count: doctors.filter((d) => d.status === status).length,
			})),
		[doctors]
	);
}

const hasAllergy = (p) => !!p.allergies && p.allergies.toLowerCase() !== "none known";

// Records folder — allergy breakdown, so the tags are specific to patient
// records instead of the appointment catalog.
export function useRecordsCatalogTags() {
	const { patients } = useServices();

	return React.useMemo(() => {
		const withAllergies = patients.filter(hasAllergy).length;
		return [
			{ title: "Has allergies", path: "/services/records", count: withAllergies },
			{ title: "No known allergies", path: "/services/records", count: patients.length - withAllergies },
		];
	}, [patients]);
}

// Reports folder — nothing to count yet (page 404s), so no tags to show.
export function useReportsCatalogTags() {
	return React.useMemo(() => [], []);
}
