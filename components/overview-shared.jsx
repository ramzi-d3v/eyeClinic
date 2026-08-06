export const overviewStats = [
	{
		label: "Pending Signatures",
		value: "09",
		delta: "+6",
		trend: "up",
		art: "signatures",
	},
	{
		label: "Total Contracts",
		value: "36",
		delta: "+7",
		trend: "up",
		art: "contracts",
	},
	{
		label: "Cancelled Contracts",
		value: "3",
		delta: "-2",
		trend: "down",
		art: "cancelled",
	},
];

// One bar per day; `highlight` is the single brand-coloured bar in the design.
export const weeklyActivity = [
	{ day: "Mon", value: 6.4 },
	{ day: "Tue", value: 11.8, highlight: true },
	{ day: "Wed", value: 4.2 },
	{ day: "Thu", value: 8.9 },
	{ day: "Fri", value: 10.6 },
	{ day: "Sat", value: 5.1 },
	{ day: "Sun", value: 7.8 },
];

export const recentProjects = [
	{ name: "Website Redesign", assignee: "Jullye", due: "08-03-2026" },
	{ name: "Dashboard", assignee: "Ismile", due: "15-03-2026" },
	{ name: "Branding", assignee: "Jordan", due: "20-03-2026" },
	{ name: "Motion", assignee: "Michel", due: "12-03-2026" },
	{ name: "Mobile design", assignee: "Lora", due: "22-03-2026" },
	{ name: "Mobile onboarding", assignee: "Smith", due: "25-03-2026" },
];

export const collaborators = ["J", "I", "M"];
