// lib/storage-locations-store.jsx
"use client";

import * as React from "react";
import { useAppData } from "@/context/app-data-context";

const COLLECTION = "storageLocations";

// Standalone location label formatter — used by consumers like add-batch-dialog
export function locationLabel(location) {
	if (!location) return "Unknown";
	return `${location.room} · Shelf ${location.shelf}`;
}

export function StorageLocationsProvider({ children }) {
  const { ensureCollection } = useAppData();

  React.useEffect(() => {
    ensureCollection(COLLECTION);
  }, [ensureCollection]);

  return children;
}

export function useStorageLocations() {
  const { 
    collections, 
    isLoading, 
    addDocument, 
    removeDocument, 
    updateDocument,
    refreshCollection 
  } = useAppData();

  const locations = React.useMemo(() => {
    return collections[COLLECTION] || [];
  }, [collections]);

  const loading = React.useMemo(() => {
    return isLoading(COLLECTION);
  }, [isLoading]);

  // Create a new storage location
  const addLocation = React.useCallback(
    async (data) => {
      const locationData = {
        room: data.room.trim(),
        shelf: data.shelf.trim(),
        notes: data.notes?.trim() || "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      return addDocument(COLLECTION, locationData);
    },
    [addDocument]
  );

  // Update an existing storage location
  const updateLocation = React.useCallback(
    async (id, data) => {
      const updateData = {
        room: data.room?.trim(),
        shelf: data.shelf?.trim(),
        notes: data.notes?.trim() || "",
        updatedAt: new Date().toISOString(),
      };
      return updateDocument(COLLECTION, id, updateData);
    },
    [updateDocument]
  );

  // Remove a storage location
  const removeLocation = React.useCallback(
    (id) => removeDocument(COLLECTION, id),
    [removeDocument]
  );

  // Refresh locations
  const refresh = React.useCallback(
    () => refreshCollection(COLLECTION),
    [refreshCollection]
  );

  // Get a single location by ID
  const getLocation = React.useCallback(
    (id) => {
      return locations.find(loc => loc.id === id) || null;
    },
    [locations]
  );

  return {
    locations,
    loading,
    addLocation,
    updateLocation,
    removeLocation,
    refresh,
    getLocation,
  };
}