import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { BatchesHeader } from "@/components/inventory/batches-header";
import { BatchesTable } from "@/components/inventory/batches-table";

export default function BatchInventoryPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold">Batch Inventory</h1>
							<p className="text-muted-foreground">
								Update status, receive stock and assign glasses to each batch.
							</p>
						</div>
						<BatchesHeader />
						<BatchesTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
