// context/app-data-context.jsx
"use client";

import * as React from "react";
import {
  fetchCategoryItems,
  createCategoryItem,
  deleteCategoryItem,
  updateCategoryItem,
  fetchDocuments,
  createDocument,
  deleteDocument,
  updateDocument as updateFirestoreDocument,
} from "@/firebase/databaseOperations";

const CACHE_KEY = "app:collections";

const AppDataContext = React.createContext(null);

// Module-level cache for in-flight requests
const inFlight = new Map();

function readCache() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.sessionStorage.getItem(CACHE_KEY)) ?? {};
  } catch {
    return {};
  }
}

function writeCache(collections) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(collections));
  } catch {
    // SessionStorage quota exceeded - just use in-memory
  }
}

export function AppDataProvider({ children }) {
  const [collections, setCollections] = React.useState({});
  const [loading, setLoading] = React.useState({});
  const [hydrated, setHydrated] = React.useState(false);
  const collectionsRef = React.useRef(collections);

  React.useEffect(() => {
    collectionsRef.current = collections;
  }, [collections]);

  // Hydrate from sessionStorage
  React.useEffect(() => {
    const cached = readCache();
    if (Object.keys(cached).length) {
      setCollections(cached);
    }
    setHydrated(true);
  }, []);

  const commit = React.useCallback((name, items) => {
    setCollections((prev) => {
      const next = { ...prev, [name]: items };
      writeCache(next);
      return next;
    });
  }, []);

  // Fetch items for a specific category
  const fetchCategory = React.useCallback(
    async (categoryName) => {
      const cacheKey = `inputs_${categoryName}`;
      
      if (inFlight.has(cacheKey)) return inFlight.get(cacheKey);

      setLoading((prev) => ({ ...prev, [cacheKey]: true }));

      const request = (async () => {
        try {
          const result = await fetchCategoryItems(categoryName);
          if (result.didSucceed) {
            commit(cacheKey, result.items);
            return true;
          }
          return false;
        } finally {
          inFlight.delete(cacheKey);
          setLoading((prev) => ({ ...prev, [cacheKey]: false }));
        }
      })();

      inFlight.set(cacheKey, request);
      return request;
    },
    [commit]
  );

  // Fetch a flat top-level collection (e.g. "storageLocations") — cache key
  // is the collection name itself, no "inputs_" prefix involved.
  const fetchFlatCollection = React.useCallback(
    async (name) => {
      if (inFlight.has(name)) return inFlight.get(name);

      setLoading((prev) => ({ ...prev, [name]: true }));

      const request = (async () => {
        try {
          const result = await fetchDocuments(name);
          if (result.didSucceed) {
            commit(name, result.items);
            return true;
          }
          return false;
        } finally {
          inFlight.delete(name);
          setLoading((prev) => ({ ...prev, [name]: false }));
        }
      })();

      inFlight.set(name, request);
      return request;
    },
    [commit]
  );

  const ensureCollection = React.useCallback(
    (name) => {
      if (!hydrated) return Promise.resolve(false);
      if (collectionsRef.current[name]) return Promise.resolve(true);

      // Check if it's a category subcollection
      if (name.startsWith("inputs_")) {
        const category = name.replace("inputs_", "");
        return fetchCategory(category);
      }

      // Otherwise treat name as a flat top-level Firestore collection.
      return fetchFlatCollection(name);
    },
    [hydrated, fetchCategory, fetchFlatCollection]
  );

  const refreshCollection = React.useCallback(
    (name) => {
      // Clear cache and refetch
      const newCollections = { ...collectionsRef.current };
      delete newCollections[name];
      writeCache(newCollections);
      setCollections(newCollections);
      return ensureCollection(name);
    },
    [ensureCollection]
  );

  const addDocument = React.useCallback(
    async (categoryName, data) => {
      try {
        const result = await createCategoryItem(categoryName, data);
        if (!result.didSucceed) {
          return { didSucceed: false };
        }

        // Update cache
        const cacheKey = `inputs_${categoryName}`;
        const current = collectionsRef.current[cacheKey] ?? [];
        const newDoc = { ...data, id: result.docId };
        commit(cacheKey, [newDoc, ...current]);

        return { didSucceed: true, docId: result.docId };
      } catch (error) {
        console.error("Error adding document:", error);
        return { didSucceed: false };
      }
    },
    [commit]
  );

  const removeDocument = React.useCallback(
    async (categoryName, docId) => {
      try {
        const result = await deleteCategoryItem(categoryName, docId);
        if (!result.didSucceed) {
          return { didSucceed: false };
        }

        // Update cache
        const cacheKey = `inputs_${categoryName}`;
        const current = collectionsRef.current[cacheKey] ?? [];
        commit(
          cacheKey,
          current.filter((item) => item.id !== docId)
        );

        return { didSucceed: true };
      } catch (error) {
        console.error("Error removing document:", error);
        return { didSucceed: false };
      }
    },
    [commit]
  );

  const updateDocument = React.useCallback(
    async (categoryName, docId, data) => {
      try {
        const result = await updateCategoryItem(categoryName, docId, data);
        if (!result.didSucceed) {
          return { didSucceed: false };
        }

        // Update cache
        const cacheKey = `inputs_${categoryName}`;
        const current = collectionsRef.current[cacheKey] ?? [];
        const updated = current.map((item) =>
          item.id === docId ? { ...item, ...data } : item
        );
        commit(cacheKey, updated);

        return { didSucceed: true };
      } catch (error) {
        console.error("Error updating document:", error);
        return { didSucceed: false };
      }
    },
    [commit]
  );

  // Generic flat-collection writes — used by stores that aren't the Inputs
  // subcollections (e.g. storage-locations-store.jsx's "storageLocations").
  // Cache key is the collection name itself.
  const addToCollection = React.useCallback(
    async (collectionName, data) => {
      const { didSucceed, docId } = await createDocument(data, collectionName);
      if (!didSucceed) return { didSucceed: false };

      const current = collectionsRef.current[collectionName] ?? [];
      const newDoc = { ...data, id: docId };
      commit(collectionName, [newDoc, ...current]);
      return { didSucceed: true, docId, item: newDoc };
    },
    [commit]
  );

  const removeFromCollection = React.useCallback(
    async (collectionName, docId) => {
      const { didSucceed } = await deleteDocument(collectionName, docId);
      if (!didSucceed) return { didSucceed: false };

      const current = collectionsRef.current[collectionName] ?? [];
      commit(
        collectionName,
        current.filter((item) => item.id !== docId)
      );
      return { didSucceed: true };
    },
    [commit]
  );

  const updateInCollection = React.useCallback(
    async (collectionName, docId, patch) => {
      const { didSucceed } = await updateFirestoreDocument(collectionName, docId, patch);
      if (!didSucceed) return { didSucceed: false };

      const current = collectionsRef.current[collectionName] ?? [];
      commit(
        collectionName,
        current.map((item) => (item.id === docId ? { ...item, ...patch } : item))
      );
      return { didSucceed: true };
    },
    [commit]
  );

  const value = React.useMemo(
    () => ({
      collections,
      isLoading: (name) => !hydrated || Boolean(loading[name]),
      ensureCollection,
      refreshCollection,
      addDocument,
      removeDocument,
      updateDocument,
      addToCollection,
      removeFromCollection,
      updateInCollection,
    }),
    [
      collections,
      hydrated,
      loading,
      ensureCollection,
      refreshCollection,
      addDocument,
      removeDocument,
      updateDocument,
      addToCollection,
      removeFromCollection,
      updateInCollection,
    ]
  );

  return (
    <AppDataContext.Provider value={value}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = React.useContext(AppDataContext);
  if (!ctx) {
    throw new Error("useAppData must be used within an AppDataProvider");
  }
  return ctx;
}

export function useCollection(name) {
  const { collections, isLoading, ensureCollection } = useAppData();

  React.useEffect(() => {
    ensureCollection(name);
  }, [name, ensureCollection]);

  return {
    items: collections[name] ?? [],
    loading: isLoading(name) && !collections[name],
  };
}