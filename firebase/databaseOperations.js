// import fixed from "./index" ............................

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
} from "firebase/firestore";

import firebase from "./firebaseInit";

const { db } = firebase;
const createDocument = async (data, cln) => {
  try {
    const docRef = await addDoc(collection(db, cln), data);
    return { didSucceed: true, docId: docRef.id };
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
    const docsQuery = query(collection(db, cln), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(docsQuery);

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

const updateDocument = async (collection, docId, data) => {

  try {
    await updateDoc(doc(db, collection, docId), data);

    return { didSucceed: true };
  } catch (error) {
    console.log("errorrrr....", error);
    return { didSucceed: false };
  }
};

const deleteDocument = async (collection, docId) => {
  try {
    await deleteDoc(doc(db, collection, docId));

    return { didSucceed: true };
  } catch (error) {
    console.log("errorrrr....", error);
    return { didSucceed: false };
  }
};

const getSingleDocument = async (collection, docId) => {
  try {
    const docSnap = await getDoc(doc(db, collection, docId));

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

//Featured Tours.......................................................................................
const fetchFeaturedTours = async () => {
  let items = [];
  try {
    const qr = query(
      collection(db, "tour-packages"),
      where("featured", "==", true),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(qr);
    querySnapshot.forEach((doc) => {
      // doc.data() is never undefined for query doc snapshots.......
      const item = { ...doc.data(), id: doc.id };
      items.push(item);
    });
    return { didSucceed: true, items };
  } catch (error) {
    console.log("errorrrr....", error);
    return { didSucceed: false, items };
  }
};

//doc get by matchihng a  multiple fields that are just a strings . eg. title,.........................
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
    // Usage

    const qr = createDynamicQuery(db, cln, userFilters);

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
    // Usage

    const qr = createDynamicQuery(db, cln, userFilters, orderByData);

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

//filter tours.......................................................
const getFilteredTours = async (cln, searchOptions) => {
  let items = [];
  try {
    // Function to fetch tours based on multiple filters.......................

    let tourQuery = collection(db, cln);

    // Apply filters...........................................................

    //tour focus...............................................
    if (searchOptions.focus !== undefined && searchOptions.focus !== "") {
      tourQuery = query(tourQuery, where("focus", "==", searchOptions.focus));
    }
    //.........................................................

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

    //when........................................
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
    //get docs....
    const querySnapshot = await getDocs(tourQuery);
    querySnapshot.forEach((doc) => {
      // doc.data() is never undefined for query doc snapshots
      const item = { ...doc.data(), id: doc.id };
      items.push(item);
    });

    //destination(done after docs have been fetched)..............................
    if (
      searchOptions.destination !== undefined &&
      searchOptions.destination !== "" &&
      items.length > 0
    ) {
      let filteredTours = [];
      //iterating through tours array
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
    console.log(
      "error......................................................................",
      error
    );
    return { didSucceed: false, items };
  }
};
//end of filter tours................................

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
          collection(db, cln),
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

export {
  createDocument,
  updateDocument,
  deleteDocument,
  fetchDocuments,
  getSingleDocument,
  getFilteredTours,
  fetchFeaturedTours,
  getSingleDocByFieldName,
  getMultipleDocsByFieldNames,
  getMultipleDocsByIds,
};
