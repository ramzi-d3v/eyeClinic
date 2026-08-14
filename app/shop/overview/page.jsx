import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { OverviewView } from "@/components/inventory/overview-view";

export default function ShopOverviewPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold">Shop Overview</h1>
							<p className="text-muted-foreground">A snapshot of stock, batches and defects.</p>
						</div>
						<OverviewView />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
