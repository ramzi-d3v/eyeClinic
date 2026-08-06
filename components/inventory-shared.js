// Data for the Inventory (Business 2) dashboard only. Deliberately not shared
// with services-shared.js — the two dashboards are independent, they just
// render through the same UI components.
export const unitsDispensed = [
	{ month: "January", patients: 184 },
	{ month: "February", patients: 212 },
	{ month: "March", patients: 246 },
	{ month: "April", patients: 231 },
	{ month: "May", patients: 288 },
	{ month: "June", patients: 305 },
	{ month: "July", patients: 264 },
	{ month: "August", patients: 331 },
	{ month: "September", patients: 312 },
	{ month: "October", patients: 358 },
	{ month: "November", patients: 402 },
	{ month: "December", patients: 276 },
];

export const stockStatus = [
	{ label: "In stock", share: 74 },
	{ label: "Low stock", share: 19 },
	{ label: "Out of stock", share: 7 },
];

export const topProducts = [
	{ path: "Ray-Ban RB5228 frames", visits: 412, delta: 9.3 },
	{ path: "Acuvue Oasys (30pk)", visits: 388, delta: 12.6 },
	{ path: "Essilor Varilux lenses", visits: 271, delta: -2.1 },
	{ path: "Oakley OX8046 frames", visits: 196, delta: 4.4 },
	{ path: "Biotrue solution 300ml", visits: 154, delta: 7.8 },
];

export const stockByCategory = [
	{ condition: "Frames", cases: 342, delta: 3.5 },
	{ condition: "Lenses", cases: 288, delta: 6.2 },
	{ condition: "Contact lenses", cases: 176, delta: -4.1 },
	{ condition: "Solutions & care", cases: 132, delta: 2.7 },
	{ condition: "Spectacles", cases: 118, delta: 5.9 },
	{ condition: "Medication", cases: 64, delta: -1.8 },
];

export const purchaseChannels = [
	{ source: "Direct from brand", bookings: 1840 },
	{ source: "Distributor", bookings: 1360 },
	{ source: "Lens lab order", bookings: 920 },
	{ source: "Bulk restock", bookings: 610 },
	{ source: "Emergency reorder", bookings: 240 },
];

export const stockMovement = [
	{ label: "Dispensed to patients", share: 62 },
	{ label: "Transferred between sites", share: 24 },
	{ label: "Returned / written off", share: 14 },
];

export const inventoryValue = [
	{ label: "Frames", share: 41 },
	{ label: "Lenses", share: 28 },
	{ label: "Contact lenses", share: 17 },
	{ label: "Solutions & care", share: 9 },
	{ label: "Medication", share: 5 },
];

export const topSuppliers = [
	{ host: "Luxottica Group", referrals: 268 },
	{ host: "EssilorLuxottica Lab", referrals: 214 },
	{ host: "Johnson & Johnson Vision", referrals: 187 },
	{ host: "Bausch + Lomb", referrals: 143 },
	{ host: "CooperVision", referrals: 96 },
];

export const inventoryPerformance = [
	{
		label: "Stock turnover",
		name: "Average times restocked per year",
		value: "6.2x",
		delta: 0.4,
		deltaLabel: "higher vs prior year",
		suffix: "x",
	},
	{
		label: "Fulfilment time",
		name: "Order placed to shelf",
		value: "3.4 days",
		delta: 0.6,
		deltaLabel: "faster vs prior month",
		suffix: " days",
	},
	{
		label: "Shrinkage",
		name: "Stock lost, damaged or expired",
		value: "1.9%",
		delta: 0.3,
		deltaLabel: "lower vs prior month",
		suffix: "%",
	},
];
