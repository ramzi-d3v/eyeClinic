import { AuthGuard } from "@/components/auth-guard";
import { RequireAdmin } from "@/components/require-admin";
import { AppShell } from "@/components/app-shell";
import { InventoryDashboard } from "@/components/inventory-dashboard";

export default function InventoryPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<InventoryDashboard />
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
