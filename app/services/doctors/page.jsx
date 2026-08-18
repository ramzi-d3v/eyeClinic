import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { DoctorsHeader } from "@/components/services/doctors-header";
import { DoctorsTable } from "@/components/services/doctors-table";

export default function DoctorsPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold title-gradient">Doctors & Clinical Staff</h1>
							<p className="text-muted-foreground">
								Manage optometrists, ophthalmologists, clinical specialists, and practice schedules.
							</p>
						</div>
						<DoctorsHeader />
						<DoctorsTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
