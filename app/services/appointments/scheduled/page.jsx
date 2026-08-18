import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsHeader } from "@/components/services/appointments-header";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function ScheduledAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold title-gradient">Scheduled Appointments</h1>
						<p className="text-muted-foreground">Appointments booked and waiting to happen.</p>
					</div>
					<AppointmentsHeader />
					<AppointmentsTable statusFilter="Scheduled" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
