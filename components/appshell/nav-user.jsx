"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
	Avatar,
	AvatarFallback,
	AvatarImage,
} from "@/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ConfirmationDialog } from "@/components/appshell/confirmation-dialog";
import { useAuth } from "@/context/auth-context";
import { toast } from "sonner";
import {
	getActiveBusiness,
	clearActiveBusiness,
	setActiveBusiness,
} from "@/components/appshell/active-business";
import { businesses } from "@/components/appshell/business-shared";
import { UserIcon, LogOutIcon, ArrowLeftRightIcon, LoaderCircleIcon, ShieldCheckIcon } from "lucide-react";

export function NavUser() {
	const { authUser, signOut } = useAuth();
	const router = useRouter();

	const name = authUser?.name || authUser?.email || "Account";
	const email = authUser?.email || "";
	const initial = name.charAt(0).toUpperCase();

	// Cookie is client-only, so read it after mount to keep SSR markup stable.
	const [activeBusiness, setActive] = React.useState(null);
	const [isSwitching, setIsSwitching] = React.useState(false);
	const [showConfirm, setShowConfirm] = React.useState(false);
	const [nextBusiness, setNextBusiness] = React.useState(null);
	const [isSigningOut, setIsSigningOut] = React.useState(false);
	React.useEffect(() => setActive(getActiveBusiness()), []);

	const handleSwitchBusiness = () => {
		// Find the opposite business
		const nextBiz = businesses.find((b) => b.title !== activeBusiness);
		if (nextBiz) {
			setNextBusiness(nextBiz);
			setShowConfirm(true);
		}
	};

	const handleConfirmSwitch = () => {
		if (!nextBusiness) return;
		const target = nextBusiness;

		setIsSwitching(true);
		setActiveBusiness(target.title);

		// The toast tracks the switch rather than claiming it already happened:
		// it stays in its loading state until the new dashboard is actually
		// being navigated to.
		toast.promise(
			new Promise((resolve) => {
				// Brief hold so the fade-out transition plays before we navigate.
				setTimeout(() => {
					router.push(target.href);
					resolve();
				}, 550);
			}),
			{
				loading: `Switching to ${target.title}…`,
				success: `You're now in ${target.title}`,
				error: "Couldn't switch dashboards",
			}
		);
	};

	const handleLogOut = async () => {
		setIsSigningOut(true);
		clearActiveBusiness();
		try {
			await signOut();
			router.replace("/login");
		} catch {
			setIsSigningOut(false);
			toast.error("Couldn't sign you out — try again.");
		}
	};

	return (
		<>
        <DropdownMenu>
            <DropdownMenuTrigger nativeButton={false} render={<Avatar className="size-8" />}><AvatarFallback>{initial}</AvatarFallback></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
				<DropdownMenuItem className="flex items-center justify-start gap-2">
					{/* plain div, not DropdownMenuLabel — this isn't a group label,
					    just the account row, and Base UI's GroupLabel requires a
					    surrounding Menu.Group it doesn't have here */}
					<div className="flex items-center gap-3">
						<Avatar className="size-10">
							<AvatarImage src={authUser?.avatar} />
							<AvatarFallback>{initial}</AvatarFallback>
						</Avatar>
						<div>
							<span className="font-medium text-foreground">{name}</span>{" "}
							<br />
							<div
                                className="max-w-full overflow-hidden overflow-ellipsis whitespace-nowrap text-muted-foreground text-xs">
								{email}
							</div>
						</div>
					</div>
				</DropdownMenuItem>
				{authUser?.isAdmin && (
					<>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<div
                                className="px-2 pt-1 pb-1.5 text-muted-foreground text-xs">
								Business
							</div>
							<DropdownMenuItem
                                className="cursor-pointer"
                                disabled={isSwitching}
                                onClick={handleSwitchBusiness}>
								{isSwitching ? (
									<LoaderCircleIcon className="animate-spin" />
								) : (
									<ArrowLeftRightIcon />
								)}
								<span className="flex-1">
									{isSwitching ? "Switching…" : "Switch business"}
								</span>
								{activeBusiness && !isSwitching && (
									<span className="text-muted-foreground text-xs">
										{activeBusiness}
									</span>
								)}
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuGroup>
							<div
                                className="px-2 pt-1 pb-1.5 text-muted-foreground text-xs">
								Administration
							</div>
							<DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() => router.push("/admin/users")}>
								<ShieldCheckIcon />
								User Permissions
							</DropdownMenuItem>
						</DropdownMenuGroup>
					</>
				)}
				
				<DropdownMenuGroup>
					<DropdownMenuItem onClick={() => router.push("/profile")}>
						<UserIcon />
						Profile
					</DropdownMenuItem>
				</DropdownMenuGroup>
				<DropdownMenuSeparator />
				<DropdownMenuGroup>
					
					
				</DropdownMenuGroup>
				
				<DropdownMenuGroup>
					
					
				</DropdownMenuGroup>
				
				
				
				<DropdownMenuGroup>
					<DropdownMenuItem
                        className="w-full cursor-pointer"
                        disabled={isSigningOut}
                        onClick={handleLogOut}
                        variant="destructive">
						{isSigningOut ? (
							<LoaderCircleIcon className="animate-spin" />
						) : (
							<LogOutIcon />
						)}
						{isSigningOut ? "Signing out…" : "Log out"}
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
        </DropdownMenu>

		<ConfirmationDialog
			open={showConfirm}
			onOpenChange={setShowConfirm}
			title={`Switch to ${nextBusiness?.title ?? "the other dashboard"}?`}
			description={nextBusiness?.description}
			confirmText="Switch"
			cancelText="Stay here"
			confirmLoading={isSwitching}
			onConfirm={handleConfirmSwitch}
			variant="default"
		/>
		</>
    );
}
