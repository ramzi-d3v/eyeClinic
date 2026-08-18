import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function EyeExamAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold title-gradient">Eye exam</h1>
						<p className="text-muted-foreground">Appointments booked for an eye exam.</p>
					</div>
					<AppointmentsTable serviceFilter="Eye exam" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
