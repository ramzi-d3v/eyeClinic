import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsHeader } from "@/components/services/appointments-header";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function CompletedAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold title-gradient">Completed Appointments</h1>
						<p className="text-muted-foreground">Appointments that have already taken place.</p>
					</div>
					<AppointmentsHeader />
					<AppointmentsTable statusFilter="Completed" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
