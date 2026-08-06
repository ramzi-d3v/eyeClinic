import { AuthGuard } from "@/components/auth-guard";
import { RequireAdmin } from "@/components/require-admin";
import { AppShell } from "@/components/app-shell";

export default function StoragePage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<h1 className="text-3xl font-bold">Storage</h1>
						<p className="text-muted-foreground">Manage warehouse and stock alerts</p>
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
