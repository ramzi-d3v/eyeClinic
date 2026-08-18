import { Suspense } from "react";
import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { InputManager } from "@/components/inventory/input-manager";

export default function InputsPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-4">
						<div>
							<h1 className="text-2xl font-bold title-gradient">Inputs</h1>
							<p className="text-sm text-muted-foreground">
								Manage the units, categories, colors, brands, and coatings offered elsewhere in
								the app.
							</p>
						</div>
						{/* InputManager reads ?section= via useSearchParams, which Next.js
						    requires a Suspense boundary around. */}
						<Suspense fallback={null}>
							<InputManager />
						</Suspense>
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
