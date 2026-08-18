import { AuthGuard } from "@/components/appshell/auth-guard";
import { AppShell } from "@/components/appshell/app-shell";
import { RecordsHeader } from "@/components/services/records-header";
import { RecordsTable } from "@/components/services/records-table";

export default function RecordsPage() {
	return (
		<AuthGuard>
			<AppShell>
				<div className="flex flex-col gap-6">
					<div>
						<h1 className="text-3xl font-bold title-gradient">Clinical Records</h1>
						<p className="text-muted-foreground">Patient details and prescription history.</p>
					</div>
					<RecordsHeader />
					<RecordsTable />
				</div>
			</AppShell>
		</AuthGuard>
	);
}
