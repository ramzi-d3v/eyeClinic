import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { ServicesDashboard } from "@/components/appshell/services-dashboard";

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
