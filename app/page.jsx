import { AuthGuard } from "@/components/appshell/auth-guard";
import { HomeContent } from "@/components/appshell/home-content";

export default function DemoPage() {
	return (
		<AuthGuard>
			<HomeContent />
		</AuthGuard>
	);
}
