import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { MedicationBatchesHeader } from "@/components/inventory/medication-batches-header";
import { MedicationBatchesTable } from "@/components/inventory/medication-batches-table";

export default function BatchMedicationPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold">Batch Medication</h1>
							<p className="text-muted-foreground">
								Track incoming medication and drops — status, expiry and storage location per batch.
							</p>
						</div>
						<MedicationBatchesHeader />
						<MedicationBatchesTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
