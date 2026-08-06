import { AuthGuard } from "@/components/auth-guard";
import { HomeContent } from "@/components/home-content";

export default function DemoPage() {
	return (
		<AuthGuard>
			<HomeContent />
		</AuthGuard>
	);
}
