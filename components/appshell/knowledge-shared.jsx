import {
	LayoutDashboardIcon,
	FolderClosedIcon,
	CalendarDaysIcon,
	BarChart2Icon,
	BoxIcon,
	AlertCircleIcon,
	WarehouseIcon,
	SlidersIcon,
	ShoppingBagIcon,
} from "lucide-react";

// Services (Clinic/Optical) dashboard railLinks
export const servicesRailLinks = [
	{ title: "Dashboard", path: "/services", icon: <LayoutDashboardIcon /> },
	{
		title: "Clinical Records",
		path: "/services/records",
		icon: <FolderClosedIcon />,
	},
	{ title: "Appointments", path: "/services/appointments", icon: <CalendarDaysIcon /> },
];

// Business (Shop) dashboard railLinks
export const businessRailLinks = [
	{ title: "Overview", path: "/shop/overview", icon: <LayoutDashboardIcon /> },
	{ title: "Items", path: "/shop/glasses", icon: <ShoppingBagIcon /> },
	{ title: "Batch", path: "/shop/batches/inventory", icon: <BoxIcon /> },
	{ title: "Defects", path: "/shop/defects", icon: <AlertCircleIcon /> },
	{ title: "Storage", path: "/shop/storage", icon: <WarehouseIcon /> },
	{ title: "Inputs", path: "/shop/inputs", icon: <SlidersIcon /> },
];

// Default export for backward compatibility
export const railLinks = businessRailLinks;

// Badge glyphs shown on each folder card, keyed to where the files came from.
export const folders = [
	{
		title: "Consultations",
		fileCount: 15,
		path: "#/records/patients/consultations",
		apps: ["drive", "notion"],
	},
	{
		title: "Prescriptions",
		fileCount: 5,
		path: "#/records/patients/prescriptions",
		apps: ["notion", "slack", "figma"],
	},
	{
		title: "Referrals",
		fileCount: 10,
		path: "#/records/patients/referrals",
		apps: ["word", "pdf"],
	},
	{
		title: "Protocols",
		fileCount: 8,
		path: "#/records/protocols",
		apps: ["figma", "drive"],
	},
];

export const files = [
	{
		name: "Eye-Exam-Protocol.pdf",
		type: "pdf",
		addedBy: { email: "dr.levi@stthomas.clinic", initial: "L" },
		size: "2.4 MB",
		added: "Apr 12, 2026",
	},
	{
		name: "Referral-Template.docx",
		type: "doc",
		addedBy: { email: "reception@stthomas.clinic", initial: "R" },
		size: "880 KB",
		added: "Apr 09, 2026",
	},
	{
		name: "Frame-Catalogue.fig",
		type: "fig",
		addedBy: { email: "optical@stthomas.clinic", initial: "O" },
		size: "14.1 MB",
		added: "Apr 04, 2026",
	},
	{
		name: "Contact-Lens-Guide.md",
		type: "md",
		addedBy: { email: "dr.marsh@stthomas.clinic", initial: "M" },
		size: "64 KB",
		added: "Mar 28, 2026",
	},
	{
		name: "Glaucoma-Screening.pdf",
		type: "pdf",
		addedBy: { email: "dr.patel@stthomas.clinic", initial: "P" },
		size: "1.1 MB",
		added: "Mar 21, 2026",
	},
	{
		name: "Monthly-Clinic-Stats.xlsx",
		type: "sheet",
		addedBy: { email: "admin@stthomas.clinic", initial: "A" },
		size: "320 KB",
		added: "Mar 18, 2026",
	},
];
