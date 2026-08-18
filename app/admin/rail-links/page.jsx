import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { InputManager } from "@/components/inventory/input-manager";

export default function RailLinksPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold title-gradient">Master Data Management</h1>
							<p className="text-muted-foreground">
								Manage inventory master data including units, categories, colors, and brands. These settings apply across the entire system.
							</p>
						</div>
						<InputManager />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
