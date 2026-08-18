import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { ItemsHeader } from "@/components/inventory/items-header";
import { GlassesTable } from "@/components/inventory/glasses-table";

export default function ItemsPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold title-gradient">Items</h1>
							<p className="text-muted-foreground">
								Every product across all categories — stock, pricing and status.
							</p>
						</div>
						<ItemsHeader />
						<GlassesTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
