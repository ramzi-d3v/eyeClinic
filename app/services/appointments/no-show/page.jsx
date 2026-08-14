import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function NoShowAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold">No-show</h1>
						<p className="text-muted-foreground">Patients who didn&apos;t show up for their booked appointment.</p>
					</div>
					<AppointmentsTable statusFilter="No-show" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
