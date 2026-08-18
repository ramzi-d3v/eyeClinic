"use client";

import * as React from "react";
import { useInventory } from "@/lib/inventory-store";
import { useMedicationBatches } from "@/lib/medication-batches-store";
import { DEFECT_STAGES, useDefects } from "@/lib/defects-store";
import { useStorageLocations } from "@/lib/storage-locations-store";
import { useInputs } from "@/lib/inputLib";
import { SECTIONS as INPUT_SECTIONS } from "@/components/inventory/input-manager";

// Catalog trees for the Business Dashboard with multiple sections

// Overview section catalog — one dashboard page, so no children to expand into.
export const overviewCatalogTree = [
	{
		title: "Dashboard",
		path: "/shop",
		isActive: true,
	},
];

// Shop items section catalog
// "Items" is a single folder: clicking its label links straight to the
// all-products page (stat cards + full table), while the chevron expands it to
// reveal the single-category pages (table only, no stat cards).
export const shopCatalogTree = [
	{
		title: "Items",
		path: "/shop/items",
		defaultOpen: true,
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
// Same "Items" pattern: clicking "Batches" links straight to the all-batches
// page (stat cards + both tables), while the chevron expands it to reveal
// the per-type batch pages (table only, no stat cards).
export const batchCatalogTree = [
	{
		title: "Batches",
		path: "/shop/batches",
		defaultOpen: true,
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
		path: "/shop/defects",
		isActive: true,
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

// Inputs section catalog — one page, so no children to expand into. The
// per-section breakdown (Units, Categories, Colors, …) lives in the Tags
// view instead (useInputsCatalogTags below).
export const inputsCatalogTree = [
	{
		title: "Inputs",
		path: "/shop/inputs",
		isActive: true,
	},
];

// Default export for backward compatibility
export const catalogTree = shopCatalogTree;

// Each sidebar gets its own tag hook, built from the pages that actually
// live *inside that folder* — not one static list reused everywhere. A tag
// always links to a real page and its count always comes from that page's
// own data source, so the Tags view stays specific to whichever folder
// you're browsing.

// The item categories with a real page behind them.
const ITEM_TAG_SOURCES = [
	{ title: "Glasses", category: "Sunglasses", path: "/shop/glasses" },
	{ title: "Frames", category: "Frame", path: "/shop/frame" },
	{ title: "Spectacles", category: "Spectacles", path: "/shop/spectacles" },
];

// Items folder (Shop sidebar) + Overview — one tag per category page, plus
// Medication (its own stock page, not a category on an item).
export function useItemsCatalogTags() {
	const { items } = useInventory();
	const { batches: medicationBatches } = useMedicationBatches();

	return React.useMemo(() => {
		const tags = ITEM_TAG_SOURCES.map((source) => ({
			title: source.title,
			path: source.path,
			count: items.filter((i) => i.category === source.category).length,
		}));

		const medicationCount = new Set(
			medicationBatches.map((b) => b.drugName).filter(Boolean)
		).size;
		tags.push({ title: "Medication", path: "/shop/medication", count: medicationCount });

		return tags;
	}, [items, medicationBatches]);
}

// Batches folder — one tag per batch type page, mirroring batchCatalogTree's
// own children (Batch Inventory, Batch Medication) instead of the item
// category list, since batches aren't items.
export function useBatchCatalogTags() {
	const { batches: inventoryBatches } = useInventory();
	const { batches: medicationBatches } = useMedicationBatches();

	return React.useMemo(
		() => [
			{ title: "Batch Inventory", path: "/shop/batches/inventory", count: inventoryBatches.length },
			{ title: "Batch Medication", path: "/shop/batches/medication", count: medicationBatches.length },
		],
		[inventoryBatches, medicationBatches]
	);
}

// Defects folder — one tag per report stage, so the count breakdown is
// specific to defects instead of the item catalog.
export function useDefectsCatalogTags() {
	const { defects } = useDefects();

	return React.useMemo(
		() =>
			DEFECT_STAGES.map((stage) => ({
				title: stage,
				path: "/shop/defects",
				count: defects.filter((d) => d.status === stage).length,
			})),
		[defects]
	);
}

// Storage folder — one tag per room, so the breakdown reflects actual
// storage locations instead of the item catalog.
export function useStorageCatalogTags() {
	const { locations } = useStorageLocations();

	return React.useMemo(() => {
		const rooms = [...new Set(locations.map((l) => l.room).filter(Boolean))].sort();
		return rooms.map((room) => ({
			title: room,
			path: "/shop/storage",
			count: locations.filter((l) => l.room === room).length,
		}));
	}, [locations]);
}

// Inputs folder — one tag per SECTIONS entry, counted from that section's
// own values, deep-linking into the matching ?section= the same way the
// folder tree's children do.
export function useInputsCatalogTags() {
	const { groups } = useInputs();

	return React.useMemo(
		() =>
			INPUT_SECTIONS.map((section) => ({
				title: section.title,
				path: `/shop/inputs?section=${section.key}`,
				count: (groups[section.key] ?? []).length,
			})),
		[groups]
	);
}
