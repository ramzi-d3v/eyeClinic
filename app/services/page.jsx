import { AuthGuard } from "@/components/auth-guard";
import { RequireAdmin } from "@/components/require-admin";
import { AppShell } from "@/components/app-shell";
import { ServicesDashboard } from "@/components/services-dashboard";

export default function ServicesPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<ServicesDashboard />
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
