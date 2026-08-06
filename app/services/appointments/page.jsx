import { AuthGuard } from "@/components/auth-guard";
import { AppShell } from "@/components/app-shell";

export default function AppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<h1 className="text-3xl font-bold">Appointments</h1>
					<p className="text-muted-foreground">Manage appointments</p>
				</div>
			</AppShell>
		</AuthGuard>
	);
}
