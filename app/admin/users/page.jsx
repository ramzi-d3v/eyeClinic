import { AuthGuard } from "@/components/appshell/auth-guard";
import { RequireAdmin } from "@/components/appshell/require-admin";
import { AppShell } from "@/components/appshell/app-shell";
import { UserAccessTable } from "@/components/appshell/user-access-table";

export default function UserPermissionsPage() {
	return (
		<AuthGuard>
			<RequireAdmin>
				<AppShell>
					<div className="flex flex-col gap-6">
						<div>
							<h1 className="text-3xl font-bold title-gradient">User Permissions</h1>
							<p className="text-muted-foreground">
								Approve new accounts and grant or revoke admin access across the clinic.
							</p>
						</div>
						<UserAccessTable />
					</div>
				</AppShell>
			</RequireAdmin>
		</AuthGuard>
	);
}
