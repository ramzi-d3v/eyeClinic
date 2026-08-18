// firebaseConfig.js
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  inMemoryPersistence,
  browserPopupRedirectResolver,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
// Add other Firebase services you need here, such as getStorage, getAnalytics, etc.


const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};


/**
 * Auth, with persistence that degrades instead of failing.
 *
 * Plain getAuth() leans on IndexedDB. When IndexedDB isn't usable — a
 * private window, a third-party-storage blocker, another tab holding the
 * connection, or the page reloading mid-popup (Fast Refresh will do this if
 * a file is saved while the Google popup is open) — the connection is torn
 * down and signInWithPopup rejects with a raw "database is closing"
 * DOMException rather than an auth/* code. That's the
 * "Something interrupted the sign-in" path in auth-page.jsx.
 *
 * The list below is ordered deliberately, with localStorage ahead of
 * IndexedDB — the reverse of the SDK's own default. An ordered list only
 * decides which mechanism is picked at startup; it can't rescue a
 * connection that dies later, which is exactly the failure being seen here
 * ("Database is closing/hidden" arrives mid-sign-in, long after init). Auth
 * only ever stores a small token, so localStorage covers the need without
 * that failure mode, and IndexedDB stays in the list for the contexts where
 * localStorage is the one that's restricted.
 */
function createAuth(app) {
  // initializeAuth wires up browser-only persistence, so on the server
  // there's nothing to configure — getAuth is the right call there.
  if (typeof window === "undefined") return getAuth(app);

  try {
    return initializeAuth(app, {
      persistence: [
        browserLocalPersistence,
        indexedDBLocalPersistence,
        browserSessionPersistence,
        inMemoryPersistence,
      ],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    // Auth was already initialized for this app — which happens whenever
    // Fast Refresh re-runs this module. Reuse the existing instance rather
    // than throwing; initializeAuth can only run once per app.
    return getAuth(app);
  }
}

function initializeFirebase() {
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

  return {
    app,
    auth: createAuth(app),
    db: getFirestore(app),
    storage: getStorage(app),
    // Add other initialized services here .............. ............... .........
  };
}

const firebase = initializeFirebase();

export default firebase;
