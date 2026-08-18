import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { ShopDashboard } from "@/components/appshell/shop-dashboard";

export default function ShopPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<ShopDashboard />
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
