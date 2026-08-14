// Catalog trees for the Business Dashboard with multiple sections

// Overview section catalog — one dashboard page, so no children to expand into.
export const overviewCatalogTree = [
	{
		title: "Dashboard",
		path: "/shop/overview",
		isActive: true,
	},
];

// Shop items section catalog
export const shopCatalogTree = [
	{
		title: "Items",
		path: "/shop/glasses",
		isActive: true,
		children: [
			{ title: "Glasses", path: "/shop/glasses" },
			{ title: "Frames", path: "/shop/frame" },
			{ title: "Spectacles", path: "/shop/spectacles" },
		],
	},
	{
		title: "Medication",
		path: "/shop/medication",
	},
	{
		title: "Purchased",
		path: "/shop/purchased",
	},
];

// Batch section catalog
export const batchCatalogTree = [
	{
		title: "Batches",
		path: "/shop/batches/inventory",
		isActive: true,
		children: [
			{ title: "Batch Inventory", path: "/shop/batches/inventory" },
			{ title: "Batch Medication", path: "/shop/batches/medication" },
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

// Storage section catalog — one page, so no children to expand into.
export const storageCatalogTree = [
	{
		title: "Storage",
		path: "/shop/storage",
		isActive: true,
	},
];

// Default export for backward compatibility
export const catalogTree = shopCatalogTree;

export const catalogTags = [
	{ title: "Frames", count: 18 },
	{ title: "Lenses", count: 9 },
	{ title: "Contact Lenses", count: 14 },
	{ title: "Solutions & Care", count: 6 },
	{ title: "Medication", count: 4 },
];
