import { AuthGuard } from "@/components/auth-guard";
import { RequireAdmin } from "@/components/require-admin";
import { AppShell } from "@/components/app-shell";

export default function DefectsPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<h1 className="text-3xl font-bold">Defects Management</h1>
						<p className="text-muted-foreground">Track and manage product defects</p>
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
