import { StethoscopeIcon, PackageIcon } from "lucide-react";

// The two independent business dashboards, offered as a choice on the
// full-screen picker (business-picker.jsx) right after an admin signs in.
export const businesses = [
	{
		title: "Services",
		description: "Appointments, exams, and procedures across the clinic.",
		href: "/services",
		icon: <StethoscopeIcon />,
	},
	{
		title: "Inventory",
		description: "Frames, lenses, and contact stock across locations.",
		href: "/inventory",
		icon: <PackageIcon />,
	},
];
