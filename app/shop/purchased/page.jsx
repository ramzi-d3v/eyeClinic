import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { PurchaseOrdersHeader } from "@/components/inventory/purchase-orders-header";
import { PurchaseOrdersTable } from "@/components/inventory/purchase-orders-table";

export default function PurchasedPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold">Purchased</h1>
							<p className="text-muted-foreground">
								Orders placed with suppliers — track status, cost, expected delivery and how much
								has sold.
							</p>
						</div>
						<PurchaseOrdersHeader />
						<PurchaseOrdersTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
