import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { AppointmentsTable } from "@/components/services/appointments-table";

export default function FollowUpAppointmentsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold title-gradient">Follow-up</h1>
						<p className="text-muted-foreground">Follow-up appointments.</p>
					</div>
					<AppointmentsTable serviceFilter="Follow-up" />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
