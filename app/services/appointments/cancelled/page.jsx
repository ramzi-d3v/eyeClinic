import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsHeader } from "@/components/services/appointments-header";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function CancelledAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold title-gradient">Cancelled Appointments</h1>
						<p className="text-muted-foreground">Appointments called off before the visit.</p>
					</div>
					<AppointmentsHeader />
					<AppointmentsTable statusFilter="Cancelled" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
