"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/navigation";
import { Loader } from "lucide-react";

export function PendingApproval() {
	const { signOut } = useAuth();
	const router = useRouter();

	const handleSignOut = async () => {
		await signOut();
		router.replace("/login");
	};

	return (
        <main className="flex min-h-screen flex-col items-center justify-center  px-6 pb-30 text-center">
            <img
				src="/logo1.png"
				alt="St. Thomas UHC Eye Clinic Logo"
				className="h-52 w-auto object-contain"
			/>
            <Loader className="size-8 animate-spin text-primary" />
            <div className="flex flex-col gap-2">
				<h1 className="font-heading text-2xl font-semibold title-gradient">
					Account awaiting approval
				</h1>
				<p className="max-w-sm text-sm text-muted-foreground">
					Thanks for registering. We&apos;ve sent a verification link to your
					email — your account is also being reviewed by an admin, and
					you&apos;ll get an email once it&apos;s approved.
				</p>
			</div>
            <Button onClick={handleSignOut} variant="outline">
				Sign out
			</Button>
        </main>
    );
}
