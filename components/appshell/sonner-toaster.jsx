"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Toaster as SonnerToaster, useSonner } from "sonner";
import {
	CircleAlertIcon,
	CircleCheckIcon,
	InfoIcon,
	LoaderCircleIcon,
	TriangleAlertIcon,
} from "lucide-react";

/**
 * BusyBackdrop
 *
 * While a loading toast is in flight the rest of the app blurs out behind it,
 * so the toast reads as the thing that's happening rather than a note in the
 * corner. It also swallows clicks for the duration — whatever is loading is
 * usually a navigation or a write, and letting the user start a second one
 * mid-flight is how you get double submits.
 *
 * Sits just under Sonner's own stacking context (999999999) so the toast
 * itself stays crisp on top of the blur.
 */
const MAX_BUSY_MS = 12000;

function BusyBackdrop() {
	const { toasts } = useSonner();
	const hasLoadingToast = toasts.some((t) => t.type === "loading");

	// The backdrop blocks the whole page, so a `toast.loading()` that never
	// gets dismissed would lock the app out permanently. Release it after a
	// ceiling regardless — the toast can linger, the blur can't.
	const [expired, setExpired] = React.useState(false);
	React.useEffect(() => {
		if (!hasLoadingToast) {
			setExpired(false);
			return;
		}
		const timer = setTimeout(() => setExpired(true), MAX_BUSY_MS);
		return () => clearTimeout(timer);
	}, [hasLoadingToast]);

	const isBusy = hasLoadingToast && !expired;

	return (
		<div
			aria-hidden={!isBusy}
			data-busy={isBusy}
			className="fixed inset-0 z-[999999998] bg-background/40 backdrop-blur-sm transition-opacity duration-300 data-[busy=false]:pointer-events-none data-[busy=false]:opacity-0 data-[busy=true]:opacity-100"
		/>
	);
}

/**
 * Toaster
 *
 * Sonner wired to the app's own theme instead of its stock palette: colours
 * come from the same tokens the rest of the UI uses (so it flips with dark
 * mode), the icons match the lucide set used everywhere else, and toasts drop
 * in from the top centre over a blurred app.
 */
export function Toaster(props) {
	const { resolvedTheme } = useTheme();

	return (
		<>
			<BusyBackdrop />
			<SonnerToaster
				theme={resolvedTheme === "dark" ? "dark" : "light"}
				position="top-center"
				closeButton
				expand
				gap={10}
				offset={24}
				duration={4000}
				visibleToasts={4}
				icons={{
					success: <CircleCheckIcon className="size-4 text-positive" />,
					error: <CircleAlertIcon className="size-4 text-destructive" />,
					warning: <TriangleAlertIcon className="size-4 text-amber-500" />,
					info: <InfoIcon className="size-4 text-primary" />,
					loading: <LoaderCircleIcon className="size-4 animate-spin text-muted-foreground" />,
				}}
				style={{
					// Sonner reads these for its default (non-rich) variants.
					"--normal-bg": "var(--popover)",
					"--normal-text": "var(--popover-foreground)",
					"--normal-border": "var(--border)",
					"--border-radius": "var(--radius-lg)",
				}}
				toastOptions={{
					classNames: {
						toast:
							"group font-sans !bg-popover/95 !text-popover-foreground !border-border !shadow-xl !backdrop-blur-md !rounded-xl",
						title: "!font-medium !text-[13px]",
						description: "!text-muted-foreground !text-xs",
						actionButton: "!bg-primary !text-primary-foreground !rounded-md !text-xs",
						cancelButton: "!bg-muted !text-muted-foreground !rounded-md !text-xs",
						closeButton:
							"!bg-popover !text-muted-foreground !border-border hover:!text-foreground transition-colors",
					},
				}}
				{...props}
			/>
		</>
	);
}
