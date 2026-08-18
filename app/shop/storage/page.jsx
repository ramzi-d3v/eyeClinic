import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { StorageLocationsHeader } from "@/components/inventory/storage-locations-header";
import { StorageLocationsTable } from "@/components/inventory/storage-locations-table";

export default function StoragePage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold title-gradient">Storage</h1>
							<p className="text-muted-foreground">
								Register the rooms and shelves batches can be assigned to.
							</p>
						</div>
						<StorageLocationsHeader />
						<StorageLocationsTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
