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
 * Fail with the actual problem when the config is missing.
 *
 * initializeApp() accepts an empty config without complaining; it's the
 * first getAuth() that rejects, deep inside the SDK, as
 * "Firebase: Error (auth/invalid-api-key)". During a production build that
 * surfaces as a prerender crash on whichever page happened to render first
 * (`/_not-found`, typically) — which points nowhere near the real cause.
 *
 * `.env.local` is gitignored, so a deploy host has none of these unless
 * they've been added to its own environment settings. That's the usual
 * reason this trips: it works locally and fails on the first deploy.
 *
 * Each value is read off firebaseConfig rather than looked up dynamically —
 * Next inlines `process.env.NEXT_PUBLIC_*` literally at build time, so
 * `process.env[someVariable]` would come back undefined in the browser
 * bundle even when the variable is set.
 */
function assertFirebaseConfig() {
  const missing = Object.entries({
    NEXT_PUBLIC_FIREBASE_API_KEY: firebaseConfig.apiKey,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: firebaseConfig.authDomain,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: firebaseConfig.projectId,
    NEXT_PUBLIC_FIREBASE_APP_ID: firebaseConfig.appId,
  })
    .filter(([, value]) => !value)
    .map(([name]) => name);

  if (missing.length) {
    throw new Error(
      `Firebase is not configured — missing ${missing.join(", ")}.\n` +
        `Set these in .env.local for local development, and in your host's ` +
        `environment variables for deploys (on Vercel: Project → Settings → ` +
        `Environment Variables, for Production, Preview and Development). ` +
        `They must keep the NEXT_PUBLIC_ prefix to reach the browser, and a ` +
        `redeploy is needed after adding them.`
    );
  }
}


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

let services = null;

function initializeFirebase() {
  if (services) return services;

  assertFirebaseConfig();
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

  services = {
    app,
    auth: createAuth(app),
    db: getFirestore(app),
    storage: getStorage(app),
    // Add other initialized services here .............. ............... .........
  };
  return services;
}

/**
 * Firebase services, built on first access rather than on import.
 *
 * Nothing here needs Firebase during a build: every caller is a client
 * component doing auth or Firestore work in the browser. But the root
 * layout mounts AuthProvider, which imports this module, so an eager
 * `initializeFirebase()` at module scope ran during static prerendering and
 * took the whole build down on pages that never touch Firebase at all
 * (`/_not-found` was the one that happened to render first).
 *
 * Behind getters, importing the module costs nothing and prerendering stays
 * clean. The config check still runs — just at the moment something
 * genuinely asks for a service, which in practice means in the browser.
 */
const firebase = {
  get app() {
    return initializeFirebase().app;
  },
  get auth() {
    return initializeFirebase().auth;
  },
  get db() {
    return initializeFirebase().db;
  },
  get storage() {
    return initializeFirebase().storage;
  },
};

export default firebase;
