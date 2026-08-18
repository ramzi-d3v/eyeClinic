// lib/shop-store.jsx
"use client";

import * as React from "react";
import { useAppData } from "@/context/app-data-context";
import { useInventory } from "@/lib/inventory-store";

// Collection names
export const COLLECTIONS = {
  BATCHES: "inventoryBatches",
  ITEMS: "inventoryItems",
  LOCATIONS: "storageLocations",
  ORDERS: "purchaseOrders",
  CUSTOMERS: "customers",
};

export function ShopProvider({ children }) {
  const { ensureCollection } = useAppData();

  React.useEffect(() => {
    Object.values(COLLECTIONS).forEach(collection => {
      ensureCollection(collection);
    });
  }, [ensureCollection]);

  return children;
}

// Re-export helpers from inventory-store for unified usage
export { getStockStatus, formatSpecs, nextBatchNumber } from "@/lib/inventory-store";

export const getStatusColor = (status) => {
  const colors = {
    Received: "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
    "In transit": "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    Partial: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20",
    Pending: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    "Out of stock": "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    "Low stock": "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    "In stock": "bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20",
  };
  return colors[status] || colors.Pending;
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);
};

export const formatDate = (value) => {
  if (!value) return "N/A";
  if (typeof value === "string") return value.slice(0, 10);
  const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toISOString().slice(0, 10);
};

// Main Shop Hook that harmonizes with useInventory
export function useShop() {
  const inventory = useInventory();
  const { 
    collections, 
    isLoading, 
    addDocument, 
    removeDocument, 
    updateDocument,
    refreshCollection 
  } = useAppData();

  const locations = React.useMemo(() => {
    return collections[COLLECTIONS.LOCATIONS] || [];
  }, [collections]);

  const orders = React.useMemo(() => {
    return collections[COLLECTIONS.ORDERS] || [];
  }, [collections]);

  const customers = React.useMemo(() => {
    return collections[COLLECTIONS.CUSTOMERS] || [];
  }, [collections]);

  return {
    batches: inventory.batches,
    items: inventory.items,
    locations,
    orders,
    customers,
    loading: inventory.loading,

    addBatch: inventory.addBatch,
    updateBatch: inventory.updateBatch,
    removeBatch: inventory.removeBatch,
    
    addItem: inventory.addItem,
    updateItem: inventory.updateItem,
    removeItem: inventory.removeItem,
    markSold: inventory.markSold,
    markDefective: inventory.markDefective,

    refresh: () => {
      inventory.refresh();
      Object.values(COLLECTIONS).forEach(collection => {
        refreshCollection(collection);
      });
    },
  };
}