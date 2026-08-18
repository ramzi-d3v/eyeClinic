"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { businesses } from "@/components/appshell/business-shared";
import { setActiveBusiness } from "@/components/appshell/active-business";
import { Logo } from "@/components/appshell/logo";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, LoaderCircleIcon } from "lucide-react";

/**
 * BusinessCardArt
 *
 * The card's watermark, built the same way StatCard's is: the mark is drawn
 * wide, anchored to the right edge, and masked by a radial fade so it never
 * meets the card border on a hard crop. A veil in the card's own surface
 * colour then washes over it from the top-left, which is what keeps the
 * copy legible while the mark still reads at the bottom-right.
 */
function BusinessCardArt({ Art, accent, surface }) {
	const uid = React.useId().replace(/:/g, "");

	return (
		<>
			<div
				aria-hidden="true"
				className="absolute inset-0"
				style={{ opacity: "var(--business-mark-opacity)" }}
			>
				<svg
					viewBox="0 0 260 160"
					preserveAspectRatio="xMaxYMid slice"
					style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
				>
					<defs>
						<radialGradient id={`bfade-${uid}`} cx="76%" cy="50%" r="72%">
							<stop offset="0%" stopColor="#fff" stopOpacity="1" />
							<stop offset="62%" stopColor="#fff" stopOpacity="0.6" />
							<stop offset="100%" stopColor="#fff" stopOpacity="0" />
						</radialGradient>
						<mask id={`bmask-${uid}`}>
							<rect width="260" height="160" fill={`url(#bfade-${uid})`} />
						</mask>
					</defs>
					<g mask={`url(#bmask-${uid})`}>
						<Art color={accent} />
					</g>
				</svg>
			</div>
			<div
				aria-hidden="true"
				className="absolute inset-0"
				// Flatter angle and an earlier clear than StatCard's veil: the
				// copy here runs down the card's left half rather than sitting
				// in one corner, so the wash needs to hold solid across that
				// column and then get out of the mark's way entirely.
				style={{
					background: `linear-gradient(105deg,
						${surface} 0%,
						${surface} 28%,
						color-mix(in oklab, ${surface} 62%, transparent) 46%,
						transparent 66%)`,
				}}
			/>
		</>
	);
}

// Full-screen onboarding-style step: the admin picks a business, then hits
// Continue. Rendered standalone (no AppShell) so it reads as a step rather
// than a page inside the app.
export function BusinessPicker() {
	const router = useRouter();
	const { signOut } = useAuth();
	const [selected, setSelected] = React.useState(businesses[0]?.title ?? null);
	const [isLeaving, setIsLeaving] = React.useState(false);

	const chosen = businesses.find((b) => b.title === selected);

	const handleContinue = React.useCallback(
		(business = chosen) => {
			if (!business || isLeaving) return;
			setIsLeaving(true);
			setActiveBusiness(business.title);
			router.push(business.href);
		},
		[chosen, isLeaving, router]
	);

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
					variant="ghost"
				>
					<ArrowLeftIcon />
					Go back
				</Button>
				<div className="flex items-center gap-2 text-muted-foreground text-sm">
					{isLeaving && <LoaderCircleIcon className="size-4 animate-spin" />}
					<span>{isLeaving ? `Opening ${chosen?.title}…` : "Step 1 of 1"}</span>
				</div>
			</div>

			<div className="flex flex-1 flex-col items-center justify-center gap-10 px-6 pb-16">
				<div className="flex flex-col items-center gap-4 text-center">
					<Logo className="h-9 w-auto text-foreground" />
					<div className="flex flex-col gap-2">
						<h1 className="font-heading text-2xl font-semibold sm:text-3xl title-gradient">
							Let&apos;s get you to the right place
						</h1>
						<p className="max-w-md text-muted-foreground text-sm">
							Which side of the clinic are you working on today?
						</p>
					</div>
				</div>

				<div
					aria-label="Choose a business"
					className="grid w-full max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2"
					role="radiogroup"
				>
					{businesses.map((business) => {
						const isSelected = business.title === selected;
						const surface = `var(--stat-${business.tone}-surface)`;
						const accent = `var(--stat-${business.tone}-accent)`;

						return (
							<button
								aria-checked={isSelected}
								className={cn(
									"group relative isolate flex min-h-56 flex-col overflow-hidden rounded-2xl p-6 text-left",
									"ring-1 transition-[transform,box-shadow,--tw-ring-color] duration-200",
									"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
									isSelected
										? "shadow-lg ring-2 ring-foreground/25"
										: "shadow-xs ring-foreground/10 hover:-translate-y-0.5 hover:shadow-md"
								)}
								key={business.title}
								onClick={() => setSelected(business.title)}
								// A second activation on an already-selected card is
								// unambiguous intent — go, rather than making the user
								// travel to the Continue button.
								onDoubleClick={() => handleContinue(business)}
								role="radio"
								style={{ background: surface }}
								type="button"
							>
								<BusinessCardArt Art={business.art} accent={accent} surface={surface} />

								{/* Everything below sits above the art + veil */}
								<div className="relative flex flex-1 flex-col gap-3">
									<div className="flex items-start justify-between gap-3">
										<span
											className="flex size-10 items-center justify-center rounded-xl [&_svg]:size-5"
											style={{ background: `color-mix(in oklab, ${accent} 14%, transparent)`, color: accent }}
										>
											{business.icon}
										</span>
										<span
											className={cn(
												"flex size-5 shrink-0 items-center justify-center rounded-full transition-colors",
												isSelected
													? "bg-foreground text-background"
													: "border border-foreground/25 group-hover:border-foreground/50"
											)}
										>
											{isSelected && <CheckIcon className="size-3" />}
										</span>
									</div>

									<div className="flex flex-col gap-1">
										<span className="font-heading text-lg font-semibold text-foreground">
											{business.title}
										</span>
										<span className="max-w-[24ch] text-muted-foreground text-sm">
											{business.description}
										</span>
									</div>

									{/* Pushed to the bottom so both cards align regardless of
									    how long the description wraps. */}
									<div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
										{business.highlights.map((h) => (
											<span
												key={h}
												className="rounded-full bg-foreground/[0.06] px-2 py-0.5 text-[11px] font-medium text-foreground/70"
											>
												{h}
											</span>
										))}
									</div>
								</div>
							</button>
						);
					})}
				</div>

				<Button
					className="min-w-52 gap-2 rounded-full"
					disabled={!chosen || isLeaving}
					onClick={() => handleContinue()}
					size="lg"
				>
					{isLeaving ? (
						<LoaderCircleIcon className="animate-spin" />
					) : (
						<>
							Continue to {chosen?.title}
							{/* Button declares `group/button`, so the arrow has to hook
							    that named group — a bare `group-hover:` would look for an
							    unnamed ancestor group and silently never fire. */}
							<ArrowRightIcon className="transition-transform group-hover/button:translate-x-0.5" />
						</>
					)}
				</Button>
			</div>
		</main>
	);
}
