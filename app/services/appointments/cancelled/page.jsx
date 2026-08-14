import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function CancelledAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold">Cancelled</h1>
						<p className="text-muted-foreground">Appointments that were cancelled before they happened.</p>
					</div>
					<AppointmentsTable statusFilter="Cancelled" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
