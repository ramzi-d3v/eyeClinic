import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function PediatricExamAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold title-gradient">Pediatric exam</h1>
						<p className="text-muted-foreground">Appointments booked for a pediatric eye exam.</p>
					</div>
					<AppointmentsTable serviceFilter="Pediatric exam" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
