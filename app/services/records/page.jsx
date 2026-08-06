import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";

export default function RecordsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<h1 className="text-3xl font-bold">Clinical Records</h1>
					<p className="text-muted-foreground">Manage clinical records</p>
				</div>
			</AppShell>
		</AuthGuard>
	);
}
