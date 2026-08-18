import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { DefectsHeader } from "@/components/inventory/defects-header";
import { DefectsTable } from "@/components/inventory/defects-table";

export default function DefectsPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold title-gradient">Defects Management</h1>
							<p className="text-muted-foreground">
								Track and manage product defects reported from inventory.
							</p>
						</div>
						<DefectsHeader />
						<DefectsTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
