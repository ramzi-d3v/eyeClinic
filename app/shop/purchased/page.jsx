import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { SalesTable } from "@/components/inventory/sales-table";

export default function PurchasedPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold title-gradient">Purchased</h1>
							<p className="text-muted-foreground">
								Everything customers have bought — what sold, when, how many and for how much.
							</p>
						</div>
						<SalesTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
