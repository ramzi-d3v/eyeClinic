// Catalog trees for the Business Dashboard with multiple sections

// Overview section catalog
export const overviewCatalogTree = [
	{
		title: "Admin Dashboard",
		path: "#/admin/business-2/dashboard",
		isActive: true,
	},
	{
		title: "Inventory Overview",
		path: "#/inventory/overview",
	},
	{
		title: "Inventory Reports",
		path: "#/inventory/reports",
	},
	{
		title: "Warehouse",
		path: "#/storage",
	},
	{
		title: "Stock Alerts",
		path: "#/stock/alerts",
	},
];

// Inventory section catalog
export const inventoryCatalogTree = [
	{
		title: "Items",
		path: "#/inventory/items",
		isActive: true,
		count: 18,
		children: [
			{ title: "Glasses", path: "#/inventory/items/glasses" },
			{ title: "Frames", path: "#/inventory/items/frames" },
			{ title: "Spectacles", path: "#/inventory/items/spectacles" },
		],
	},
	{
		title: "Medication",
		path: "#/inventory/medication",
	},
	{
		title: "Purchase Orders",
		path: "#/inventory/purchase-orders",
	},
];

// Batch section catalog
export const batchCatalogTree = [
	{
		title: "Batches",
		path: "#/inventory/batches",
		isActive: true,
		children: [
			{ title: "batches", path: "#/inventory/batches/all" },
			{ title: "Batch Management", path: "#/inventory/batches/management" },
		],
	},
];

// Defects section catalog
export const defectsCatalogTree = [
	{
		title: "Defects",
		path: "#/defects",
		isActive: true,
		children: [
			{ title: "Defect Report", path: "#/defects/report" },
		],
	},
];

// Storage section catalog
export const storageCatalogTree = [
	{
		title: "Storage",
		path: "#/inventory/storage",
		isActive: true,
		children: [
			{ title: "Warehouse", path: "#/inventory/storage/warehouse" },
			{ title: "Stock Alerts", path: "#/inventory/storage/stock-alerts" },
		],
	},
];

// Default export for backward compatibility
export const catalogTree = inventoryCatalogTree;

export const catalogTags = [
	{ title: "Frames", count: 18 },
	{ title: "Lenses", count: 9 },
	{ title: "Contact Lenses", count: 14 },
	{ title: "Solutions & Care", count: 6 },
	{ title: "Medication", count: 4 },
];
