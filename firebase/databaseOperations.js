// firebase/databaseOperations.js

import {
  collection,
  addDoc,
  getDocs,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
  getDoc,
  query,
  where,
  setDoc, // <-- This was missing!
} from "firebase/firestore";

import firebase from "./firebaseInit";

// Resolved on first call, never at import. The root layout pulls this
// module in transitively, so destructuring here would construct Firebase
// during static prerendering and fail the build on pages that never
// touch it — see the lazy getters in firebaseInit.js.
const getDb = () => firebase.db;

// ============================================
// ORIGINAL FUNCTIONS (keep as is)
// ============================================

const createDocument = async (data, cln) => {
  try {
    const docRef = await addDoc(collection(getDb(), cln), data);
    return { didSucceed: true, docId: docRef.id };
  } catch (error) {
    console.error("Error creating document: ", error);
    return {
      didSucceed: false,
      message: "something went wrong..document not added",
    };
  }
};

// Mints a document id locally — no network call. Lets a caller put the row
// into local state, and link other records to it, before the write has
// reached the server. Pair with createDocumentWithId to actually persist.
const newDocumentId = (cln) => doc(collection(getDb(), cln)).id;

const createDocumentWithId = async (data, cln, docId) => {
  try {
    await setDoc(doc(getDb(), cln, docId), data);
    return { didSucceed: true, docId };
  } catch (error) {
    console.error("Error creating document: ", error);
    return {
      didSucceed: false,
      message: "something went wrong..document not added",
    };
  }
};

const fetchDocuments = async (cln) => {
  let items = [];
  try {
    const docsQuery = query(
      collection(getDb(), cln), 
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(docsQuery);

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const item = { 
        ...data, 
        id: doc.id,
        value: data.value || data.name || data.label || "Unnamed"
      };
      items.push(item);
    });

    return { didSucceed: true, items };
  } catch (error) {
    console.error("Error fetching documents:", error);
    return { didSucceed: false, items };
  }
};

const updateDocument = async (collection, docId, data) => {
  try {
    await updateDoc(doc(getDb(), collection, docId), data);
    return { didSucceed: true };
  } catch (error) {
    console.log("errorrrr....", error);
    return { didSucceed: false };
  }
};

const deleteDocument = async (collection, docId) => {
  try {
    await deleteDoc(doc(getDb(), collection, docId));
    return { didSucceed: true };
  } catch (error) {
    console.log("errorrrr....", error);
    return { didSucceed: false };
  }
};

const getSingleDocument = async (collection, docId) => {
  try {
    const docSnap = await getDoc(doc(getDb(), collection, docId));
    if (docSnap.exists()) {
      return { didSucceed: true, document: docSnap.data() };
    } else {
      console.log(`id : ${docId}...doc: doc not found`);
      return { didSucceed: true, document: null };
    }
  } catch (error) {
    console.log(
      `error....................id : ${docId}...doc: doc not found`,
      error
    );
    return { didSucceed: false };
  }
};

// ============================================
// NEW CATEGORY FUNCTIONS FOR INPUTS SUBCOLLECTIONS
// ============================================

// Get or create a category document with a specific ID
const getOrCreateCategory = async (categoryName) => {
  try {
    const docRef = doc(getDb(), "inputs", categoryName);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      // Create the category document with the category name as ID
      await setDoc(docRef, {
        name: categoryName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
    
    return { didSucceed: true, categoryId: categoryName };
  } catch (error) {
    console.error("Error getting/creating category:", error);
    return { didSucceed: false };
  }
};

// Create an item in a category's items subcollection
const createCategoryItem = async (categoryName, data) => {
  try {
    // Ensure category exists
    const categoryResult = await getOrCreateCategory(categoryName);
    if (!categoryResult.didSucceed) {
      return { didSucceed: false };
    }

    const docRef = await addDoc(
      collection(getDb(), "inputs", categoryName, "items"),
      data
    );
    
    return { didSucceed: true, docId: docRef.id };
  } catch (error) {
    console.error("Error creating category item:", error);
    return { didSucceed: false };
  }
};

// Fetch all items from a category's items subcollection
const fetchCategoryItems = async (categoryName) => {
  let items = [];
  try {
    // Check if category exists
    const docRef = doc(getDb(), "inputs", categoryName);
    const docSnap = await getDoc(docRef);
    
    if (!docSnap.exists()) {
      return { didSucceed: true, items: [] };
    }

    const docsQuery = query(
      collection(getDb(), "inputs", categoryName, "items"),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(docsQuery);

    querySnapshot.forEach((doc) => {
      const item = { ...doc.data(), id: doc.id };
      items.push(item);
    });

    return { didSucceed: true, items };
  } catch (error) {
    console.error("Error fetching category items:", error);
    return { didSucceed: false, items: [] };
  }
};

// Delete an item from a category's items subcollection
const deleteCategoryItem = async (categoryName, itemId) => {
  try {
    await deleteDoc(doc(getDb(), "inputs", categoryName, "items", itemId));
    return { didSucceed: true };
  } catch (error) {
    console.error("Error deleting category item:", error);
    return { didSucceed: false };
  }
};

// Update an item in a category's items subcollection
const updateCategoryItem = async (categoryName, itemId, data) => {
  try {
    await updateDoc(doc(getDb(), "inputs", categoryName, "items", itemId), data);
    return { didSucceed: true };
  } catch (error) {
    console.error("Error updating category item:", error);
    return { didSucceed: false };
  }
};

// Get a single item from a category's items subcollection
const getCategoryItem = async (categoryName, itemId) => {
  try {
    const docSnap = await getDoc(doc(getDb(), "inputs", categoryName, "items", itemId));
    if (docSnap.exists()) {
      return { didSucceed: true, item: { ...docSnap.data(), id: docSnap.id } };
    } else {
      return { didSucceed: true, item: null };
    }
  } catch (error) {
    console.error("Error fetching category item:", error);
    return { didSucceed: false };
  }
};

// Delete a category document and all its items
const deleteCategory = async (categoryName) => {
  try {
    // First delete all items in the subcollection
    const itemsResult = await fetchCategoryItems(categoryName);
    if (itemsResult.didSucceed) {
      for (const item of itemsResult.items) {
        await deleteCategoryItem(categoryName, item.id);
      }
    }
    
    // Then delete the category document
    await deleteDoc(doc(getDb(), "inputs", categoryName));
    return { didSucceed: true };
  } catch (error) {
    console.error("Error deleting category:", error);
    return { didSucceed: false };
  }
};

// ============================================
// TOUR / FILTER FUNCTIONS (keep as is)
// ============================================

// Featured Tours
const fetchFeaturedTours = async () => {
  let items = [];
  try {
    const qr = query(
      collection(getDb(), "tour-packages"),
      where("featured", "==", true),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(qr);
    querySnapshot.forEach((doc) => {
      const item = { ...doc.data(), id: doc.id };
      items.push(item);
    });
    return { didSucceed: true, items };
  } catch (error) {
    console.log("errorrrr....", error);
    return { didSucceed: false, items };
  }
};

// Function to create a Firestore query with dynamic where clauses
const createDynamicQuery = (db, collectionName, filters, orderByData) => {
  let q = collection(db, collectionName);

  filters.forEach((filter) => {
    if (filter.fieldName === "focus" || filter.fieldName === "tags") {
      q = query(q, where(filter.fieldName, "array-contains", filter.value));
    } else {
      q = query(q, where(filter.fieldName, "==", filter.value));
    }
  });

  // Add orderBy clause if needed
  if (
    orderByData &&
    !Object.values(orderByData).some((itm) => {
      return itm === "" || itm === null || itm === undefined;
    })
  ) {
    q = query(q, orderBy(orderByData.fieldName, orderByData.value));
  }

  return q;
};

const getSingleDocByFieldName = async (cln, userFilters) => {
  try {
    const qr = createDynamicQuery(getDb(), cln, userFilters);
    const docSnap = await getDocs(qr);

    if (!docSnap.empty) {
      let item = {};
      docSnap.forEach((doc) => {
        item = { ...doc.data(), id: doc.id };
      });
      return {
        didSucceed: true,
        document: item,
      };
    } else {
      console.log("doc not found");
      return { didSucceed: true, document: null };
    }
  } catch (error) {
    console.log("errorrrrrrrrrrrrrrrrrrrr fetching doc", error);
    return { didSucceed: false, document: null };
  }
};

const getMultipleDocsByFieldNames = async (cln, userFilters, orderByData) => {
  try {
    const qr = createDynamicQuery(getDb(), cln, userFilters, orderByData);
    const docSnap = await getDocs(qr);

    if (!docSnap.empty) {
      let item = {};
      let itemsArrary = [];
      docSnap.forEach((doc) => {
        item = { ...doc.data(), id: doc.id };
        itemsArrary = [...itemsArrary, item];
      });
      return {
        didSucceed: true,
        documents: itemsArrary,
      };
    } else {
      console.log("error....................collection is empty");
      return { didSucceed: true, documents: [] };
    }
  } catch (error) {
    console.log("error........................", error);
    return { didSucceed: false, documents: null };
  }
};

// Filter tours
const getFilteredTours = async (cln, searchOptions) => {
  let items = [];
  try {
    let tourQuery = collection(getDb(), cln);

    // Tour focus
    if (searchOptions.focus !== undefined && searchOptions.focus !== "") {
      tourQuery = query(tourQuery, where("focus", "==", searchOptions.focus));
    }

    // Duration
    if (searchOptions.duration !== undefined && searchOptions.duration !== "") {
      const minValue = searchOptions.duration.value[0];
      const maxValue = searchOptions.duration.value[1];

      tourQuery = query(
        tourQuery,
        where("durationTitle", "==", searchOptions.duration.durationTitle),
        where("duration", ">=", parseInt(minValue)),
        where("duration", "<=", parseInt(maxValue))
      );
    }

    // Months
    if (searchOptions.months !== undefined && searchOptions.months !== "") {
      tourQuery = query(
        tourQuery,
        where("availability", "array-contains-any", [
          parseInt(searchOptions.months[0]),
          parseInt(searchOptions.months[1]),
        ])
      );
    }

    tourQuery = query(tourQuery, orderBy("createdAt", "desc"));
    
    const querySnapshot = await getDocs(tourQuery);
    querySnapshot.forEach((doc) => {
      const item = { ...doc.data(), id: doc.id };
      items.push(item);
    });

    // Destination filter (done after docs have been fetched)
    if (
      searchOptions.destination !== undefined &&
      searchOptions.destination !== "" &&
      items.length > 0
    ) {
      let filteredTours = [];
      items.forEach((item) => {
        const hasDestination = item.itinerary.some(
          (itn) => itn.destination == searchOptions.destination
        );
        if (hasDestination) {
          filteredTours.push(item);
        }
      });
      items = [...filteredTours];
    }

    return { didSucceed: true, items };
  } catch (error) {
    console.log("error......................................................................", error);
    return { didSucceed: false, items };
  }
};

const getMultipleDocsByIds = async (cln, ids) => {
  if (!ids || ids.length === 0) return { didSucceed: true, documents: [] };
  
  try {
    // Firestore "in" queries are limited to 30 items
    const batches = [];
    for (let i = 0; i < ids.length; i += 30) {
      batches.push(ids.slice(i, i + 30));
    }

    const results = await Promise.all(
      batches.map(async (batch) => {
        const qr = query(
          collection(getDb(), cln),
          where("__name__", "in", batch)
        );
        const snap = await getDocs(qr);
        return snap.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      })
    );

    return { 
      didSucceed: true, 
      documents: results.flat() 
    };
  } catch (error) {
    console.error(`Error fetching multiple docs from ${cln}:`, error);
    return { didSucceed: false, documents: [] };
  }
};

// ============================================
// EXPORTS
// ============================================

export {
  // Original functions
  createDocument,
  createDocumentWithId,
  newDocumentId,
  updateDocument,
  deleteDocument,
  fetchDocuments,
  getSingleDocument,
  getFilteredTours,
  fetchFeaturedTours,
  getSingleDocByFieldName,
  getMultipleDocsByFieldNames,
  getMultipleDocsByIds,
  // New category functions
  getOrCreateCategory,
  createCategoryItem,
  fetchCategoryItems,
  deleteCategoryItem,
  updateCategoryItem,
  getCategoryItem,
  deleteCategory,
};