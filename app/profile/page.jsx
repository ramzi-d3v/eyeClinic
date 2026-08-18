import { AuthGuard } from "@/components/appshell/auth-guard";
import { ProfileContent } from "@/components/appshell/profile-content";

export default function ProfilePage() {
	return (
		<AuthGuard>
			<ProfileContent />
		</AuthGuard>
	);
}
