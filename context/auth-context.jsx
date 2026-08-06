"use client";

// Mirrors tms-main's AppContext auth slice: listen for Firebase auth state,
// merge in the matching Firestore `users` doc (which carries `isActive`),
// and expose it as `authUser` / `isFetchingAuthUser`.
import * as React from "react";
import Cookies from "js-cookie";
import { onAuthStateChanged, signOut as firebaseSignOut } from "firebase/auth";
import firebase from "@/firebase/firebaseInit";
import { getSingleDocByFieldName } from "@/firebase/databaseOperations";

const AuthContext = React.createContext(null);

export function useAuth() {
	const ctx = React.useContext(AuthContext);
	if (!ctx) throw new Error("useAuth must be used within AuthProvider");
	return ctx;
}

export function AuthProvider({ children }) {
	const [authUser, setAuthUser] = React.useState(null);
	const [isFetchingAuthUser, setIsFetchingAuthUser] = React.useState(true);
	const { auth } = firebase;

	React.useEffect(() => {
		const unsubscribe = onAuthStateChanged(auth, (user) => {
			if (!user) {
				setAuthUser(null);
				setIsFetchingAuthUser(false);
				return;
			}

			(async () => {
				const { didSucceed, document } = await getSingleDocByFieldName("users", [
					{ fieldName: "userId", value: user.uid },
				]);

				setAuthUser(
					didSucceed && document
						? document
						: { userId: user.uid, email: user.email, isActive: false }
				);
				setIsFetchingAuthUser(false);
			})();
		});

		return () => unsubscribe();
	}, [auth]);

	const signOut = React.useCallback(async () => {
		await firebaseSignOut(auth);
		Cookies.remove("authToken", { path: "/" });
	}, [auth]);

	const value = React.useMemo(
		() => ({ authUser, isFetchingAuthUser, signOut }),
		[authUser, isFetchingAuthUser, signOut]
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
