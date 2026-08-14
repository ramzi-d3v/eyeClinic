"use client";

// Inside <AuthGuard>, so authUser is guaranteed signed-in and active here —
// this just decides which landing experience an admin vs. a regular user sees.
import * as React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { AppShell } from "@/components/appshell/app-shell";
import { Dashboard } from "@/components/appshell/dashboard";
import { BusinessPicker } from "@/components/appshell/business-picker";
import { businesses } from "@/components/appshell/business-shared";
import { getActiveBusiness } from "@/components/appshell/active-business";
import { GlobalLoader } from "@/components/appshell/global-loader";

export function HomeContent() {
	const { authUser } = useAuth();
	const router = useRouter();
	const isAdmin = !!authUser?.isAdmin;

	// The cookie is only readable on the client, so resolve it after mount
	// and hold a blank frame until then — otherwise an admin who already
	// picked would see the chooser flash before being redirected away.
	const [resolved, setResolved] = React.useState(false);
	const [redirecting, setRedirecting] = React.useState(false);

	React.useEffect(() => {
		if (!isAdmin) {
			setResolved(true);
			return;
		}

		const active = getActiveBusiness();
		const match = businesses.find((b) => b.title === active);

		if (match) {
			setRedirecting(true);
			router.replace(match.href);
			return;
		}

		setResolved(true);
	}, [isAdmin, router]);

	if (!resolved || redirecting) {
		return <GlobalLoader />;
	}

	// Admin with no business chosen yet — full-screen step, rendered bare
	// (no AppShell) so it reads as onboarding rather than a page in the app.
	if (isAdmin) return <BusinessPicker />;

	return (
		<AppShell>
			<Dashboard />
		</AppShell>
	);
}
