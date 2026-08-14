import { APPOINTMENT_SERVICES, APPOINTMENT_STATUSES } from "@/lib/services-store";

// Catalog trees for the Services dashboard, one per section — mirrors
// shop-catalog-shared.jsx's per-route tree pattern.

// Dashboard section catalog — one dashboard page, so no children to expand into.
export const dashboardCatalogTree = [
	{ title: "Dashboard", path: "/services", isActive: true },
];

// Clinical Records section catalog. Consultations/Prescriptions/Referrals/
// Protocols/Handbook don't have their own data anywhere in the app (patients
// have no visit-type or document fields) — every node here routes to the
// one real page, the patient records table, rather than a page with
// invented content.
export const recordsCatalogTree = [
	{
		title: "Patient Records",
		path: "/services/records",
		isActive: true,
		children: [
			// Branch headers (nodes with children) only expand/collapse in
			// FolderTree — they never navigate. This leaf is what actually
			// makes "/services/records" itself reachable, same as Shop's
			// "All items" under its "Items" branch.
			{ title: "All records", path: "/services/records" },
			{
				title: "Consultations",
				path: "/services/records",
				defaultOpen: true,
				children: [
					{ title: "Eye Exams", path: "/services/records" },
					{ title: "Follow-ups", path: "/services/records" },
				],
			},
			{ title: "Prescriptions", path: "/services/records" },
			{ title: "Referrals", path: "/services/records" },
		],
	},
	{ title: "Clinical Protocols", path: "/services/records" },
	{ title: "Staff Handbook", path: "/services/records" },
];

// Appointments section catalog — built from the real status/service lists
// the appointments table and booking dialog already use. Each child routes
// to a real page: AppointmentsTable pre-filtered by that status or service
// (see app/services/appointments/[status]/ and .../by-service/[service]/).
export const appointmentsCatalogTree = [
	{
		title: "Appointments",
		path: "/services/appointments",
		isActive: true,
		children: [
			// See the note in recordsCatalogTree — branch headers don't
			// navigate, so this leaf is what makes the unfiltered
			// "/services/appointments" page reachable from the sidebar.
			{ title: "All appointments", path: "/services/appointments" },
			...APPOINTMENT_STATUSES.map((status) => ({
				title: status,
				path: `/services/appointments/${status.toLowerCase().replace(/\s+/g, "-")}`,
			})),
		],
	},
	{
		title: "By service",
		path: "/services/appointments",
		children: APPOINTMENT_SERVICES.map((service) => ({
			title: service,
			path: `/services/appointments/by-service/${service.toLowerCase().replace(/\s+/g, "-")}`,
		})),
	},
];

export const catalogTags = [
	{ title: "Optometry", count: 12 },
	{ title: "Ophthalmology", count: 8 },
	{ title: "Optical", count: 21 },
	{ title: "Front Desk", count: 5 },
];
