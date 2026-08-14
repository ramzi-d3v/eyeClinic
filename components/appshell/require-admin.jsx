"use client";

// Use inside <AuthGuard> — by the time this runs authUser is guaranteed
// signed-in and active, so it only has to check the admin flag.
import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { getActiveBusiness, setActiveBusiness } from "@/components/appshell/active-business";
import { GlobalLoader } from "@/components/appshell/global-loader";

export function RequireAdmin({ business, children }) {
	const { authUser } = useAuth();
	const router = useRouter();
	const isAdmin = !!authUser?.isAdmin;

	React.useEffect(() => {
		if (authUser && !isAdmin) {
			router.replace("/");
		}
	}, [authUser, isAdmin, router]);

	// Landing straight on a business URL (bookmark, back button, hard reload)
	// counts as picking it — otherwise "/" would bounce the admin back to the
	// chooser and the avatar menu would show the wrong active business.
	React.useEffect(() => {
		if (isAdmin && business && getActiveBusiness() !== business) {
			setActiveBusiness(business);
		}
	}, [isAdmin, business]);

	if (!isAdmin) {
		return <GlobalLoader />;
	}

	return children;
}
