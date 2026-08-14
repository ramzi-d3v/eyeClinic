"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { businesses } from "@/components/appshell/business-shared";
import { setActiveBusiness } from "@/components/appshell/active-business";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeftIcon, CheckIcon, LoaderCircleIcon } from "lucide-react";

// Full-screen onboarding-style step: the admin picks a business, then hits
// Continue. Rendered standalone (no AppShell) so it reads as a step rather
// than a page inside the app.
export function BusinessPicker() {
	const router = useRouter();
	const { signOut } = useAuth();
	const [selected, setSelected] = React.useState(businesses[0]?.title ?? null);
	const [isLeaving, setIsLeaving] = React.useState(false);

	const chosen = businesses.find((b) => b.title === selected);

	const handleContinue = () => {
		if (!chosen) return;
		setIsLeaving(true);
		setActiveBusiness(chosen.title);
		router.push(chosen.href);
	};

	const handleGoBack = async () => {
		await signOut();
		router.replace("/login");
	};

	return (
        <main className="flex min-h-svh flex-col bg-background">
            <div className="flex items-center justify-between px-5 py-4">
				<Button
                    className="gap-1.5 text-muted-foreground"
                    onClick={handleGoBack}
                    size="sm"
                    variant="ghost"><ArrowLeftIcon />Go back</Button>
				<div className="flex items-center gap-2 text-muted-foreground text-sm">
					<span>Step 1/1</span>
					{isLeaving && <LoaderCircleIcon className="size-4 animate-spin" />}
				</div>
			</div>

            <div
                className="flex flex-1 flex-col items-center justify-center gap-10 px-6 pb-16">
				<div className="flex flex-col items-center gap-2 text-center">
					<h1 className="font-heading text-2xl font-semibold sm:text-3xl">
						Let&apos;s get you to the right place
					</h1>
					<p className="max-w-md text-muted-foreground text-sm">
						Which side of the clinic are you working on today?
					</p>
				</div>

				<div
                    aria-label="Choose a business"
                    className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2"
                    role="radiogroup">
					{businesses.map((business) => {
						const isSelected = business.title === selected;
						return (
							<button
                                aria-checked={isSelected}
                                className={cn(
									"group relative flex flex-col gap-3 rounded-xl border p-5 text-left transition-colors",
									isSelected
										? "border-dashed border-primary bg-accent"
										: "border-border hover:bg-accent/50"
								)}
                                key={business.title}
                                onClick={() => setSelected(business.title)}
                                role="radio"
                                type="button">
								<span
                                    className={cn(
										"absolute top-4 right-4 flex size-5 items-center justify-center rounded-full transition-colors",
										isSelected
											? "bg-foreground text-background"
											: "border border-muted-foreground/40"
									)}>
									{isSelected && <CheckIcon className="size-3" />}
								</span>
								<span
                                    className="flex size-8 items-center justify-center rounded-lg text-foreground [&_svg]:size-5">
									{business.icon}
								</span>
								<span className="font-heading font-medium">{business.title}</span>
								<span className="text-muted-foreground text-sm">
									{business.description}
								</span>
							</button>
						);
					})}
				</div>

				<Button
                    className="min-w-44 rounded-full"
                    disabled={!chosen || isLeaving}
                    onClick={handleContinue}
                    size="lg">Continue</Button>
			</div>
        </main>
    );
}
