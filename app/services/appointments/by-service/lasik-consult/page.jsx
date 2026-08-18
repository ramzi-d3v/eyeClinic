import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function LasikConsultAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold title-gradient">LASIK consult</h1>
						<p className="text-muted-foreground">Appointments booked for a LASIK consultation.</p>
					</div>
					<AppointmentsTable serviceFilter="LASIK consult" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
