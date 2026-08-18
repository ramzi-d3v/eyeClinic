// lib/inputLib.jsx
//
// The Inputs page's master data: units, categories, colors, brands, suppliers,
// coatings, forms. Each is a Firestore subcollection at inputs/{category}/items,
// read through the shared browser cache in context/app-data-context.jsx — so
// every category is fetched at most once per tab. RailLinksProvider (mounted
// in app/layout.js) kicks off all seven fetches up front; useInputs() below is
// what components actually read from and write through.
"use client";

import * as React from "react";
import { useAppData } from "@/context/app-data-context";

export const INPUTS = [
  "units",
  "categories",
  "colors",
  "brands",
  "suppliers",
  "coatings",
  "forms",
];

function emptyGroups() {
  return Object.fromEntries(INPUTS.map((key) => [key, []]));
}

export function RailLinksProvider({ children }) {
  const { ensureCollection } = useAppData();

  React.useEffect(() => {
    // Ensure all categories are loaded
    INPUTS.forEach(category => {
      ensureCollection(`inputs_${category}`);
    });
  }, [ensureCollection]);

  return children;
}

export function useInputs() {
  const { collections, isLoading, addDocument, removeDocument, refreshCollection } = useAppData();

  // Build groups from collections
  const groups = React.useMemo(() => {
    const next = emptyGroups();
    INPUTS.forEach(category => {
      const cacheKey = `inputs_${category}`;
      const items = collections[cacheKey] || [];
      next[category] = items.map(item => ({
        id: item.id,
        value: item.value
      }));
    });
    return next;
  }, [collections]);

  // Check if any category is loading
  const loading = React.useMemo(() => {
    return INPUTS.some(category => 
      isLoading(`inputs_${category}`)
    );
  }, [isLoading]);

  const addItem = React.useCallback(
    async (category, value) => {
      const trimmed = value.trim();
      if (!trimmed) return { didSucceed: false };

      const data = {
        value: trimmed,
        createdAt: new Date().toISOString(),
      };

      return addDocument(category, data);
    },
    [addDocument]
  );

  const removeItem = React.useCallback(
    (category, id) => removeDocument(category, id),
    [removeDocument]
  );

  return React.useMemo(
    () => ({
      // Flat string arrays for dropdowns
      units: groups.units.map((i) => i.value),
      categories: groups.categories.map((i) => i.value),
      colors: groups.colors.map((i) => i.value),
      brands: groups.brands.map((i) => i.value),
      suppliers: groups.suppliers.map((i) => i.value),
      coatings: groups.coatings.map((i) => i.value),
      forms: groups.forms.map((i) => i.value),
      // Full {id, value} entries for the Inputs page
      groups,
      loading,
      addItem,
      removeItem,
      refresh: () => {
        INPUTS.forEach(category => {
          refreshCollection(`inputs_${category}`);
        });
      },
    }),
    [groups, loading, addItem, removeItem, refreshCollection]
  );
}