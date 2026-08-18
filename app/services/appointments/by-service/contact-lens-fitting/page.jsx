import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function ContactLensFittingAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold title-gradient">Contact lens fitting</h1>
						<p className="text-muted-foreground">Appointments booked for a contact lens fitting.</p>
					</div>
					<AppointmentsTable serviceFilter="Contact lens fitting" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
