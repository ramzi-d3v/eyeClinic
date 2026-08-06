import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";

export default function ReportsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<h1 className="text-3xl font-bold">Reports</h1>
					<p className="text-muted-foreground">View reports</p>
				</div>
			</AppShell>
		</AuthGuard>
	);
}
