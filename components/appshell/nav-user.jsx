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
import { useToast } from "@/context/toast-context";
import {
	getActiveBusiness,
	clearActiveBusiness,
	setActiveBusiness,
} from "@/components/appshell/active-business";
import { businesses } from "@/components/appshell/business-shared";
import { UserIcon, BellIcon, CommandIcon, LifeBuoyIcon, GraduationCapIcon, CreditCardIcon, LogOutIcon, ArrowLeftRightIcon } from "lucide-react";

export function NavUser() {
	const { authUser, signOut } = useAuth();
	const router = useRouter();
	const { addToast } = useToast();

	const name = authUser?.name || authUser?.email || "Account";
	const email = authUser?.email || "";
	const initial = name.charAt(0).toUpperCase();

	// Cookie is client-only, so read it after mount to keep SSR markup stable.
	const [activeBusiness, setActive] = React.useState(null);
	const [isSwitching, setIsSwitching] = React.useState(false);
	const [showConfirm, setShowConfirm] = React.useState(false);
	const [nextBusiness, setNextBusiness] = React.useState(null);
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
		if (nextBusiness) {
			setIsSwitching(true);
			setActiveBusiness(nextBusiness.title);

			// Show toast immediately
			addToast(`Switched to ${nextBusiness.title}`, { type: "success" });

			// Delay to allow the fade-out transition to play before navigating
			setTimeout(() => {
				router.push(nextBusiness.href);
			}, 600);
		}
	};

	const handleLogOut = async () => {
		clearActiveBusiness();
		await signOut();
		router.replace("/login");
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
                                onClick={handleSwitchBusiness}>
								<ArrowLeftRightIcon />
								<span className="flex-1">Switch business</span>
								{activeBusiness && (
									<span className="text-muted-foreground text-xs">
										{activeBusiness}
									</span>
								)}
							</DropdownMenuItem>
						</DropdownMenuGroup>
					</>
				)}
				
				<DropdownMenuGroup>
					<DropdownMenuItem>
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
                        onClick={handleLogOut}
                        variant="destructive">
						<LogOutIcon />
						Log out
					</DropdownMenuItem>
				</DropdownMenuGroup>
			</DropdownMenuContent>
        </DropdownMenu>

		<ConfirmationDialog
			open={showConfirm}
			onOpenChange={setShowConfirm}
			title="Switch Dashboard"
			description={`Are you sure you want to switch to ${nextBusiness?.title}?`}
			confirmText="Yes, Switch"
			cancelText="Cancel"
			onConfirm={handleConfirmSwitch}
			variant="default"
		/>
		</>
    );
}
