// lib/shop-store.jsx
"use client";

import * as React from "react";
import { useAppData } from "@/context/app-data-context";

// Collection names
const COLLECTIONS = {
  BATCHES: "inventoryBatches",
  ITEMS: "inventoryItems",
  LOCATIONS: "storageLocations",
  ORDERS: "orders",
  CUSTOMERS: "customers",
};

export function ShopProvider({ children }) {
  const { ensureCollection } = useAppData();

  React.useEffect(() => {
    // Ensure all shop collections are loaded
    Object.values(COLLECTIONS).forEach(collection => {
      ensureCollection(collection);
    });
  }, [ensureCollection]);

  return children;
}

// ============================================
// Utility Functions
// ============================================

export const getStockStatus = (item) => {
  if (!item) return "Unknown";
  const stock = Number(item.stock) || 0;
  if (stock <= 0) return "Out of stock";
  if (stock < 5) return "Low stock";
  return "In stock";
};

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
  }).format(amount);
};

export const formatDate = (value) => {
  if (!value) return "N/A";
  if (typeof value === "string") return value.slice(0, 10);
  const date = typeof value.toDate === "function" ? value.toDate() : new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toISOString().slice(0, 10);
};

// ============================================
// Main Shop Hook
// ============================================

export function useShop() {
  const { 
    collections, 
    isLoading, 
    addDocument, 
    removeDocument, 
    updateDocument,
    refreshCollection 
  } = useAppData();

  // ============================================
  // Data Selectors
  // ============================================

  const batches = React.useMemo(() => {
    return collections[COLLECTIONS.BATCHES] || [];
  }, [collections]);

  const items = React.useMemo(() => {
    return collections[COLLECTIONS.ITEMS] || [];
  }, [collections]);

  const locations = React.useMemo(() => {
    return collections[COLLECTIONS.LOCATIONS] || [];
  }, [collections]);

  const orders = React.useMemo(() => {
    return collections[COLLECTIONS.ORDERS] || [];
  }, [collections]);

  const customers = React.useMemo(() => {
    return collections[COLLECTIONS.CUSTOMERS] || [];
  }, [collections]);

  const loading = React.useMemo(() => {
    return Object.values(COLLECTIONS).some(name => isLoading(name));
  }, [isLoading]);

  // ============================================
  // Batch Operations
  // ============================================

  const addBatch = React.useCallback(
    async (data) => {
      const batchData = {
        ...data,
        status: data.status || "Pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return addDocument(COLLECTIONS.BATCHES, batchData);
    },
    [addDocument]
  );

  const updateBatch = React.useCallback(
    async (id, data) => {
      const updateData = {
        ...data,
        updatedAt: new Date().toISOString(),
      };
      return updateDocument(COLLECTIONS.BATCHES, id, updateData);
    },
    [updateDocument]
  );

  const removeBatch = React.useCallback(
    async (id) => {
      // Check if batch has items
      const hasItems = items.some(item => item.batchId === id);
      if (hasItems) {
        return { didSucceed: false, error: "Batch has items assigned" };
      }
      return removeDocument(COLLECTIONS.BATCHES, id);
    },
    [items, removeDocument]
  );

  const getBatch = React.useCallback(
    (id) => {
      return batches.find(batch => batch.id === id) || null;
    },
    [batches]
  );

  const getBatchesByStatus = React.useCallback(
    (status) => {
      return batches.filter(batch => batch.status === status);
    },
    [batches]
  );

  const getBatchesByCategory = React.useCallback(
    (category) => {
      return batches.filter(batch => batch.category === category);
    },
    [batches]
  );

  // ============================================
  // Item Operations
  // ============================================

  const addItem = React.useCallback(
    async (data) => {
      const itemData = {
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return addDocument(COLLECTIONS.ITEMS, itemData);
    },
    [addDocument]
  );

  const updateItem = React.useCallback(
    async (id, data) => {
      const updateData = {
        ...data,
        updatedAt: new Date().toISOString(),
      };
      return updateDocument(COLLECTIONS.ITEMS, id, updateData);
    },
    [updateDocument]
  );

  const removeItem = React.useCallback(
    async (id) => {
      return removeDocument(COLLECTIONS.ITEMS, id);
    },
    [removeDocument]
  );

  const getItem = React.useCallback(
    (id) => {
      return items.find(item => item.id === id) || null;
    },
    [items]
  );

  const getItemsByBatch = React.useCallback(
    (batchId) => {
      return items.filter(item => item.batchId === batchId);
    },
    [items]
  );

  const getItemsByLocation = React.useCallback(
    (locationId) => {
      return items.filter(item => item.locationId === locationId);
    },
    [items]
  );

  // ============================================
  // Location Operations
  // ============================================

  const addLocation = React.useCallback(
    async (data) => {
      const locationData = {
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return addDocument(COLLECTIONS.LOCATIONS, locationData);
    },
    [addDocument]
  );

  const updateLocation = React.useCallback(
    async (id, data) => {
      const updateData = {
        ...data,
        updatedAt: new Date().toISOString(),
      };
      return updateDocument(COLLECTIONS.LOCATIONS, id, updateData);
    },
    [updateDocument]
  );

  const removeLocation = React.useCallback(
    async (id) => {
      // Check if location has items
      const hasItems = items.some(item => item.locationId === id);
      if (hasItems) {
        return { didSucceed: false, error: "Location has items assigned" };
      }
      return removeDocument(COLLECTIONS.LOCATIONS, id);
    },
    [items, removeDocument]
  );

  const getLocation = React.useCallback(
    (id) => {
      return locations.find(location => location.id === id) || null;
    },
    [locations]
  );

  const getLocationLabel = React.useCallback(
    (location) => {
      if (!location) return "Unknown";
      return `${location.room} · Shelf ${location.shelf}`;
    },
    []
  );

  // ============================================
  // Order Operations
  // ============================================

  const addOrder = React.useCallback(
    async (data) => {
      const orderData = {
        ...data,
        status: data.status || "Pending",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return addDocument(COLLECTIONS.ORDERS, orderData);
    },
    [addDocument]
  );

  const updateOrder = React.useCallback(
    async (id, data) => {
      const updateData = {
        ...data,
        updatedAt: new Date().toISOString(),
      };
      return updateDocument(COLLECTIONS.ORDERS, id, updateData);
    },
    [updateDocument]
  );

  const removeOrder = React.useCallback(
    async (id) => {
      return removeDocument(COLLECTIONS.ORDERS, id);
    },
    [removeDocument]
  );

  const getOrder = React.useCallback(
    (id) => {
      return orders.find(order => order.id === id) || null;
    },
    [orders]
  );

  const getOrdersByStatus = React.useCallback(
    (status) => {
      return orders.filter(order => order.status === status);
    },
    [orders]
  );

  // ============================================
  // Customer Operations
  // ============================================

  const addCustomer = React.useCallback(
    async (data) => {
      const customerData = {
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return addDocument(COLLECTIONS.CUSTOMERS, customerData);
    },
    [addDocument]
  );

  const updateCustomer = React.useCallback(
    async (id, data) => {
      const updateData = {
        ...data,
        updatedAt: new Date().toISOString(),
      };
      return updateDocument(COLLECTIONS.CUSTOMERS, id, updateData);
    },
    [updateDocument]
  );

  const removeCustomer = React.useCallback(
    async (id) => {
      return removeDocument(COLLECTIONS.CUSTOMERS, id);
    },
    [removeDocument]
  );

  const getCustomer = React.useCallback(
    (id) => {
      return customers.find(customer => customer.id === id) || null;
    },
    [customers]
  );

  // ============================================
  // Analytics / Computed Values
  // ============================================

  const getBatchStats = React.useCallback(
    (batchId) => {
      const batch = getBatch(batchId);
      if (!batch) return null;

      const batchItems = getItemsByBatch(batchId);
      const totalUnits = batchItems.reduce((sum, item) => sum + (Number(item.stock) || 0), 0);
      const ordered = Number(batch.quantity) || 0;
      const assignedPct = ordered > 0 ? Math.round((totalUnits / ordered) * 100) : 0;
      const stockValue = batchItems.reduce(
        (sum, item) => sum + (Number(item.stock) || 0) * (Number(item.price) || 0),
        0
      );

      return {
        totalUnits,
        ordered,
        assignedPct,
        stockValue,
        itemCount: batchItems.length,
      };
    },
    [getBatch, getItemsByBatch]
  );

  const getLocationStats = React.useCallback(
    (locationId) => {
      const locationItems = getItemsByLocation(locationId);
      const totalUnits = locationItems.reduce((sum, item) => sum + (Number(item.stock) || 0), 0);
      const totalValue = locationItems.reduce(
        (sum, item) => sum + (Number(item.stock) || 0) * (Number(item.price) || 0),
        0
      );

      return {
        itemCount: locationItems.length,
        totalUnits,
        totalValue,
        uniqueProducts: new Set(locationItems.map(item => item.sku)).size,
      };
    },
    [getItemsByLocation]
  );

  const getInventorySummary = React.useCallback(() => {
    const totalItems = items.reduce((sum, item) => sum + (Number(item.stock) || 0), 0);
    const totalValue = items.reduce(
      (sum, item) => sum + (Number(item.stock) || 0) * (Number(item.price) || 0),
      0
    );
    const uniqueProducts = new Set(items.map(item => item.sku)).size;

    return {
      totalItems,
      totalValue,
      uniqueProducts,
      totalBatches: batches.length,
      totalLocations: locations.length,
      pendingOrders: orders.filter(o => o.status === "Pending").length,
    };
  }, [items, batches, locations, orders]);

  // ============================================
  // Refresh
  // ============================================

  const refresh = React.useCallback(() => {
    Object.values(COLLECTIONS).forEach(collection => {
      refreshCollection(collection);
    });
  }, [refreshCollection]);

  // ============================================
  // Return
  // ============================================

  return {
    // Data
    batches,
    items,
    locations,
    orders,
    customers,
    loading,

    // Batch operations
    addBatch,
    updateBatch,
    removeBatch,
    getBatch,
    getBatchesByStatus,
    getBatchesByCategory,
    getBatchStats,

    // Item operations
    addItem,
    updateItem,
    removeItem,
    getItem,
    getItemsByBatch,
    getItemsByLocation,

    // Location operations
    addLocation,
    updateLocation,
    removeLocation,
    getLocation,
    getLocationLabel,
    getLocationStats,

    // Order operations
    addOrder,
    updateOrder,
    removeOrder,
    getOrder,
    getOrdersByStatus,

    // Customer operations
    addCustomer,
    updateCustomer,
    removeCustomer,
    getCustomer,

    // Analytics
    getInventorySummary,

    // Utilities
    refresh,
  };
}