import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { MedicationStockHeader } from "@/components/inventory/medication-stock-header";
import { MedicationStockTable } from "@/components/inventory/medication-stock-table";

export default function MedicationPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold title-gradient">Medication</h1>
							<p className="text-muted-foreground">
								Medication stock on hand, grouped by drug — quantities, expiry and value.
							</p>
						</div>
						<MedicationStockHeader />
						<MedicationStockTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
