// Single shared full-screen loading state, used at every point where we're
// waiting on an auth/role/business check before deciding what to render or
// where to redirect (auth-guard, require-admin, home-content, auth-page).
//
// Previously each of those checks held its own blank `bg-background` frame
// while it resolved. Because the checks run one after another (auth, then
// admin, then business), that produced a flicker of blank -> blank -> blank
// as each guard mounted its own empty frame. Using one identical spinner
// everywhere means a chain of redirects reads as a single continuous load
// instead of a stutter.
import { Loader } from "lucide-react";

export function GlobalLoader() {
	return (
		<main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-background">
			<div className="relative flex items-center justify-center">
				<span className="absolute size-16 rounded-full bg-primary/10 animate-ping" />
				<span className="absolute size-12 rounded-full bg-primary/10" />
				<Loader className="relative size-7 animate-spin text-primary" />
			</div>
			<div className="flex flex-col items-center gap-1">
				<p className="text-sm text-muted-foreground">
					Loading your{" "}
					<span className="text-primary font-medium">clinic</span>
				</p>
				<p className="text-xs text-muted-foreground/70">
					Just a moment while we get things ready
				</p>
			</div>
		</main>
	);
}