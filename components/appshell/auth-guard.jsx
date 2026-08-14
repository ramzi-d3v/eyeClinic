"use client";

// Gates a page behind auth: redirects to /login when signed out, shows the
// pending-approval screen when the account exists but isn't active yet
// (mirrors tms-main's dashboard layout.js gate), otherwise renders children.
import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { PendingApproval } from "@/components/appshell/pending-approval";
import { GlobalLoader } from "@/components/appshell/global-loader";

export function AuthGuard({ children }) {
	const { authUser, isFetchingAuthUser } = useAuth();
	const router = useRouter();

	React.useEffect(() => {
		if (!isFetchingAuthUser && !authUser) {
			router.replace("/login");
		}
	}, [authUser, isFetchingAuthUser, router]);

	// Shared skeleton while auth resolves or a redirect is about to happen —
	// keeps this in step with the other guards instead of its own blank frame.
	if (isFetchingAuthUser || !authUser) {
		return <GlobalLoader />;
	}
	if (!authUser.isActive) return <PendingApproval />;

	return children; 
}
