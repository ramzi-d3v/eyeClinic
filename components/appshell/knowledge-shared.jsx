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
	StethoscopeIcon,
} from "lucide-react";

// Services (Clinic/Optical) dashboard railLinks
export const servicesRailLinks = [
	{ title: "Dashboard", path: "/services", icon: <LayoutDashboardIcon /> },
	{ title: "Doctors & Staff", path: "/services/doctors", icon: <StethoscopeIcon /> },
	{
		title: "Clinical Records",
		path: "/services/records",
		icon: <FolderClosedIcon />,
	},
	{ title: "Appointments", path: "/services/appointments", icon: <CalendarDaysIcon /> },
];

// Business (Shop) dashboard railLinks
export const businessRailLinks = [
	{ title: "Overview", path: "/shop", icon: <LayoutDashboardIcon /> },
	{ title: "Items", path: "/shop/glasses", icon: <ShoppingBagIcon /> },
	{ title: "Batch", path: "/shop/batches/inventory", icon: <BoxIcon /> },
	{ title: "Defects", path: "/shop/defects", icon: <AlertCircleIcon /> },
	{ title: "Storage", path: "/shop/storage", icon: <WarehouseIcon /> },
	{ title: "Inputs", path: "/shop/inputs", icon: <SlidersIcon /> },
];

// Default export for backward compatibility
export const railLinks = businessRailLinks;
