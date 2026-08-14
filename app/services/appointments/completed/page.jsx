import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function CompletedAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold">Completed</h1>
						<p className="text-muted-foreground">Appointments that have already taken place.</p>
					</div>
					<AppointmentsTable statusFilter="Completed" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
