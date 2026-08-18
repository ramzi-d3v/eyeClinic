import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { GlassesTable } from "@/components/inventory/glasses-table";

export default function SpectaclesPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold title-gradient">Spectacles</h1>
							<p className="text-muted-foreground">
								Every spectacles product received through batches — stock, pricing and status.
							</p>
						</div>
						<GlassesTable categoryFilter="Spectacles" />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
