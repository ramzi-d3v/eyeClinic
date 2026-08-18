import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { AllBatchesHeader } from "@/components/inventory/all-batches-header";
import { AllBatchesTable } from "@/components/inventory/all-batches-table";

export default function BatchesPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold title-gradient">Batches</h1>
							<p className="text-muted-foreground">
								Every batch across inventory and medication  stock, status and delivery.
							</p>
						</div>
						<AllBatchesHeader />
						<AllBatchesTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
