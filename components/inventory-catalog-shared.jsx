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
		title: "Glasses",
		path: "#/inventory/glasses",
		count: 18,
		isActive: true,
		children: [
			{
				title: "Designer frames",
				path: "#/inventory/frames/designer",
				count: 6,
				defaultOpen: true,
				children: [
					{ title: "Ray-Ban", path: "#/inventory/frames/designer/ray-ban", count: 4 },
					{ title: "Oakley", path: "#/inventory/frames/designer/oakley", count: 3 },
				],
			},
			{ title: "Kids frames", path: "#/inventory/frames/kids", count: 5 },
			{ title: "Sunglasses", path: "#/inventory/frames/sunglasses", count: 7 },
			{ title: "Add glasses", path: "#/inventory/glasses/new" },
			{ title: "Glass brands", path: "#/inventory/glasses/brands" },
		],
	},
	{
		title: "Lenses",
		path: "#/inventory/lenses",
		children: [
			{ title: "Prescription lenses", path: "#/inventory/lenses/prescription" },
			{ title: "Contact lenses", path: "#/inventory/lenses/contacts" },
		],
	},
	{ title: "Solutions & Care", path: "#/inventory/solutions" },
	{
		title: "Medication",
		path: "#/inventory/medication",
		children: [
			{ title: "Add medication", path: "#/inventory/medication/new" },
		],
	},
	{
		title: "Purchase Orders",
		path: "#/inventory/purchase-orders",
		children: [
			{ title: "Create purchase order", path: "#/inventory/purchase-orders/new" },
		],
	},
	{ title: "Suppliers", path: "#/inventory/suppliers" },
];

// Batch section catalog
export const batchCatalogTree = [
	{
		title: "Batch Management",
		path: "#/batches",
		isActive: true,
		children: [
			{ title: "Create batch", path: "#/batches/new" },
			{ title: "View all batches", path: "#/batches/list" },
			{ title: "Batch reports", path: "#/batches/reports" },
		],
	},
	{
		title: "Batch History",
		path: "#/batches/history",
	},
	{
		title: "Batch Analytics",
		path: "#/batches/analytics",
	},
];

// Defects section catalog
export const defectsCatalogTree = [
	{
		title: "Defects",
		path: "#/defects",
		isActive: true,
		children: [
			{ title: "Report defect", path: "#/defects/new" },
			{ title: "Open defects", path: "#/defects/open" },
			{ title: "Resolved defects", path: "#/defects/resolved" },
		],
	},
	{
		title: "Quality Control",
		path: "#/defects/quality-control",
	},
	{
		title: "Defect Analytics",
		path: "#/defects/analytics",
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
