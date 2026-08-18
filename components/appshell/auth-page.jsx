"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import Cookies from "js-cookie";
import {
	createUserWithEmailAndPassword,
	signInWithEmailAndPassword,
	signInWithPopup,
	GoogleAuthProvider,
	sendEmailVerification,
	setPersistence,
	browserLocalPersistence,
} from "firebase/auth";
import firebase from "@/firebase/firebaseInit";
import { createDocument, getSingleDocByFieldName } from "@/firebase/databaseOperations";
import { useAuth } from "@/context/auth-context";
import { GoogleIcon } from "@/components/icons/google-icon";
import { Logo } from "@/components/appshell/logo";
import { Button } from "@/components/ui/button";
import {
	InputGroup,
	InputGroupAddon,
	InputGroupInput,
} from "@/components/ui/input-group";
import { AuthDivider } from "@/components/appshell/auth-divider";
import { FloatingPaths } from "@/components/appshell/floating-paths";
import { GlobalLoader } from "@/components/appshell/global-loader";
import { ThemeSwitcher } from "@/components/appshell/theme-switcher";
import {
	ChevronLeftIcon,
	AtSignIcon,
	LockIcon,
	UserIcon,
	CircleAlertIcon,
	CircleCheckIcon,
	LoaderCircleIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Framer/motion's parent→child variant propagation (initial="hidden"
// animate="show" + a matching `variants` prop on each descendant) doesn't
// resolve in this app — items are left stuck at their hidden state. Rather
// than fight that, each item gets its own explicit initial/animate/delay,
// which sidesteps propagation entirely and reproduces the same staggered
// fade-up. `makeFadeUp` is called once per render to get a fresh counter —
// it must NOT be a module-level counter, or delays would keep climbing
// across re-renders and be shared between every mounted instance.
function makeFadeUp() {
	let index = 0;
	return () => {
		const delay = 0.1 + index * 0.08;
		index += 1;
		return {
			initial: { opacity: 0, y: 12 },
			animate: { opacity: 1, y: 0 },
			transition: { duration: 0.35, ease: "easeOut", delay },
		};
	};
}

// Firebase's auth/* error codes, mapped to something readable.
function describeAuthError(error) {
	switch (error.code) {
		case "auth/invalid-credential":
		case "auth/wrong-password":
		case "auth/user-not-found":
			return "Wrong email or password.";
		case "auth/email-already-in-use":
			return "An account with that email already exists.";
		case "auth/weak-password":
			return "Password should be at least 6 characters.";
		case "auth/invalid-email":
			return "That email address doesn't look right.";
		case "auth/popup-closed-by-user":
		case "auth/cancelled-popup-request":
			return null; // user dismissed the popup — not worth showing an error for
		case "auth/popup-blocked":
			return "Your browser blocked the sign-in window. Allow pop-ups for this site, then try again.";
		case "auth/network-request-failed":
			return "Couldn't reach the sign-in service. Check your connection and try again.";
		case "auth/too-many-requests":
			return "Too many attempts. Wait a moment and try again.";
		// The next three are project configuration, not anything the person
		// signing in can fix — so they name the setting instead of asking
		// them to "try again" at something that will keep failing.
		case "auth/unauthorized-domain":
			return "This site isn't an authorised sign-in domain. Add it in Firebase Console → Authentication → Settings → Authorised domains.";
		case "auth/operation-not-allowed":
			return "Google sign-in isn't enabled for this project. Turn it on in Firebase Console → Authentication → Sign-in method.";
		case "auth/account-exists-with-different-credential":
			return "An account with this email already exists using a different sign-in method.";
		default:
			// A browser-storage failure (IndexedDB unavailable or torn down
			// mid-flow — private windows, third-party storage blockers, another
			// tab, or a Fast Refresh reload while the popup is open) surfaces as
			// a raw "database is closing" DOMException, not an auth/* code.
			// firebaseInit.js now falls back through other persistence
			// mechanisms, so reaching this should mean storage is blocked
			// outright rather than merely interrupted.
			if (/database|indexeddb/i.test(error.message ?? "")) {
				return "Your browser is blocking the storage sign-in needs. Allow cookies and site data for this site, or try a normal (non-private) window.";
			}
			return error.message || "Something went wrong. Please try again.";
	}
}

// The IndexedDB failure behind "Database is closing/hidden" — a raw
// DOMException with no auth/* code, so it can only be recognised by message.
const isStorageError = (error) =>
	!error?.code && /database|indexeddb/i.test(error?.message ?? "");

function showAuthError(setNotice, error) {
	// The mapped copy above is deliberately non-technical, which means the
	// actual code/message would otherwise be lost — log the raw error so a
	// failure is still diagnosable from the console.
	console.error("[auth]", error?.code ?? "(no code)", error);
	const text = describeAuthError(error);
	if (text) setNotice({ type: "error", text });
}

export function AuthPage() {
	const router = useRouter();
	const { authUser, isFetchingAuthUser } = useAuth();
	// firebase.auth is deliberately NOT read here. It's a getter that builds
	// the SDK on first touch (see firebaseInit.js), and reading it during
	// render would construct Firebase while this page is statically
	// prerendered — failing the build wherever the config isn't present.
	// Every use below is inside an event handler, so each resolves it there.

	const [mode, setMode] = useState("signin");
	const isSignIn = mode === "signin";

	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	// Tracks which provider is in flight ("email" | "google" | null) so only
	// the button you actually pressed shows a spinner.
	const [pending, setPending] = useState(null);
	const isSubmitting = pending !== null;
	const [notice, setNotice] = useState(null); // { type: "error" | "success", text }
	const fadeUp = makeFadeUp();

	// Already signed in — no reason to see the auth screen. Admins get the
	// Services/Inventory choice on "/" as its own full-screen step.
	useEffect(() => {
		if (!isFetchingAuthUser && authUser) {
			router.replace("/");
		}
	}, [authUser, isFetchingAuthUser, router]);

	// While we're still resolving auth state, or once we know the user is
	// signed in and about to be redirected, show the shared skeleton rather
	// than a form that flashes and then gets yanked away.
	if (isFetchingAuthUser || authUser) {
		return <GlobalLoader />;
	}

	const switchMode = (next) => {
		setMode(next);
		setNotice(null);
	};

	const handleEmailSubmit = async (event) => {
		event.preventDefault();
		setNotice(null);
		const { auth } = firebase;

		if (!isSignIn && password.length < 6) {
			setNotice({ type: "error", text: "Password should be at least 6 characters." });
			return;
		}

		setPending("email");
		try {
			if (isSignIn) {
				const credentials = await signInWithEmailAndPassword(auth, email, password);
				const token = await credentials.user.getIdToken();
				Cookies.set("authToken", token, { path: "/", expires: 7 });
				router.push("/");
				return;
			}

			// Sign up: create the auth user, then a Firestore profile that
			// starts inactive — same shape as tms-main's register flow, so an
			// admin has to flip `isActive` before the account can sign in.
			// The user stays signed in (no signOut here) and goes straight to
			// "/" — AuthGuard sees `isActive: false` and renders the pending
			// screen itself, so there's no bounce back through the login form.
			const credentials = await createUserWithEmailAndPassword(auth, email, password);
			const rs = await createDocument(
				{
					name,
					email,
					userId: credentials.user.uid,
					roles: [],
					isAdmin: false,
					isActive: false,
					isEmailVerified: false,
					createdAt: new Date(),
				},
				"users"
			);

			if (!rs.didSucceed) {
				setNotice({
					type: "error",
					text: "Something went wrong while saving your account.",
				});
				setPending(null);
				return;
			}

			await sendEmailVerification(credentials.user);
			const token = await credentials.user.getIdToken();
			Cookies.set("authToken", token, { path: "/", expires: 7 });
			router.push("/");
			return;
		} catch (error) {
			showAuthError(setNotice, error);
		}
		setPending(null);
	};

	const handleGoogleSignIn = async () => {
		setNotice(null);
		setPending("google");
		const { auth } = firebase;

		// Step 1 — the sign-in itself. Kept in its own try so only a genuine
		// auth failure reports as one.
		let user;
		try {
			const result = await signInWithPopup(auth, new GoogleAuthProvider());
			user = result.user;
		} catch (error) {
			// "Database is closing/hidden": the IndexedDB connection Auth was
			// using went away mid-flow. firebaseInit.js already prefers
			// localStorage, but the popup resolver can still reach for
			// IndexedDB, so pin persistence to localStorage for this session
			// and try once more before giving up on the whole sign-in.
			if (isStorageError(error)) {
				console.warn("[auth] storage failed mid-popup, retrying on localStorage", error);
				try {
					await setPersistence(auth, browserLocalPersistence);
					const retry = await signInWithPopup(auth, new GoogleAuthProvider());
					user = retry.user;
				} catch (retryError) {
					showAuthError(setNotice, retryError);
					setPending(null);
					return;
				}
			} else {
				showAuthError(setNotice, error);
				setPending(null);
				return;
			}
		}

		// Step 2 — the Firestore profile. The account exists and the session is
		// live from here on, so a failure below is not "sign-in was
		// interrupted"; saying so would send someone round the login loop
		// forever when signing in already worked.
		try {
			const token = await user.getIdToken();
			Cookies.set("authToken", token, { path: "/", expires: 7 });

			const { didSucceed, document } = await getSingleDocByFieldName("users", [
				{ fieldName: "userId", value: user.uid },
			]);

			// A failed *lookup* must not fall through to creating a profile —
			// didSucceed false means "couldn't tell", and treating that as
			// "no profile yet" would write a duplicate on every retry.
			if (didSucceed && !document) {
				const created = await createDocument(
					{
						name: user.displayName || "",
						email: user.email,
						userId: user.uid,
						roles: [],
						isAdmin: false,
						isActive: false,
						isEmailVerified: true,
						createdAt: new Date(),
					},
					"users"
				);
				if (!created.didSucceed) {
					setNotice({
						type: "error",
						text: "Signed in, but your profile couldn't be saved. Refresh to try again.",
					});
					setPending(null);
					return;
				}
			} else if (!didSucceed) {
				setNotice({
					type: "error",
					text: "Signed in, but your profile couldn't be loaded. Refresh to try again.",
				});
				setPending(null);
				return;
			}

			router.push("/");
		} catch (error) {
			console.error("[auth] profile step failed after Google sign-in", error);
			setNotice({
				type: "error",
				text: "Signed in, but your profile couldn't be loaded. Refresh to try again.",
			});
			setPending(null);
		}
	};

	return (
        <main
            className="relative md:h-screen md:overflow-hidden lg:grid lg:grid-cols-2">
            <div
                className="relative hidden h-full flex-col border-r bg-secondary p-10 lg:flex dark:bg-secondary/20">
				<div
                    className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-background" />

				<div className="z-10 flex flex-1 flex-col items-center justify-center">
					<img
						src="/logo1.png"
						alt="St. Thomas UHC Eye Clinic Logo"
						className="h-96 w-auto object-contain"
					/>
				</div>

				<div className="absolute inset-0">
					<FloatingPaths position={1} />
				</div>
			</div>
            <div className="relative flex min-h-screen flex-col justify-center px-8">
				{/* Top Shades */}
				<div
                    aria-hidden
                    className="absolute inset-0 isolate -z-10 opacity-60 contain-strict">
					<div
                        className="absolute top-0 right-0 h-320 w-140 -translate-y-87.5 rounded-full bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,--theme(--color-foreground/.06)_0,hsla(0,0%,55%,.02)_50%,--theme(--color-foreground/.01)_80%)]" />
					<div
                        className="absolute top-0 right-0 h-320 w-60 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,--theme(--color-foreground/.04)_0,--theme(--color-foreground/.01)_80%,transparent_100%)] [translate:5%_-50%]" />
					<div
                        className="absolute top-0 right-0 h-320 w-60 -translate-y-87.5 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,--theme(--color-foreground/.04)_0,--theme(--color-foreground/.01)_80%,transparent_100%)]" />
				</div>
				<Button
                    className="absolute top-7 left-5"
                    variant="ghost"
                    render={<Link href="/" />}
                    nativeButton={false}><ChevronLeftIcon data-icon="inline-start" />Home</Button>
				<ThemeSwitcher className="absolute top-7 right-5" />

				<motion.div className="mx-auto space-y-4 sm:w-sm">
					<motion.div {...fadeUp()}>
						<Logo className="h-4.5 lg:hidden" />
					</motion.div>

					{/* Mode toggle - fixed height across tabs */}
					<motion.div
						{...fadeUp()}
						className="grid h-10 grid-cols-2 gap-1 rounded-lg bg-secondary p-1 dark:bg-secondary/40"
					>
						<button
							type="button"
							disabled={isSubmitting}
							onClick={() => switchMode("signin")}
							className={cn(
								"relative rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-60",
								isSignIn
									? "text-foreground"
									: "text-muted-foreground hover:text-foreground"
							)}
						>
							{isSignIn && (
								<motion.span
									layoutId="auth-toggle-pill"
									className="absolute inset-0 rounded-md bg-background shadow-sm"
									transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
								/>
							)}
							<span className="relative z-10">Sign In</span>
						</button>
						<button
							type="button"
							disabled={isSubmitting}
							onClick={() => switchMode("signup")}
							className={cn(
								"relative rounded-md text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-60",
								!isSignIn
									? "text-foreground"
									: "text-muted-foreground hover:text-foreground"
							)}
						>
							{!isSignIn && (
								<motion.span
									layoutId="auth-toggle-pill"
									className="absolute inset-0 rounded-md bg-background shadow-sm"
									transition={{ type: "spring", duration: 0.4, bounce: 0.2 }}
								/>
							)}
							<span className="relative z-10">Sign Up</span>
						</button>
					</motion.div>

					<motion.div {...fadeUp()} className="flex flex-col space-y-1">
						<h1 className="font-bold text-2xl tracking-wide title-gradient">
							{isSignIn ? "Welcome Back!" : "Join Now!"}
						</h1>
						<p className="text-base text-muted-foreground">
							{isSignIn
								? "login to your St. Thomas UHC Eye Clinic account."
								: "create your St. Thomas UHC Eye Clinic account."}
						</p>
					</motion.div>

					<AnimatePresence initial={false} mode="wait">
						{notice && (
							<motion.div
								key={notice.text}
								initial={{ opacity: 0, height: 0, marginBottom: 0 }}
								animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
								exit={{ opacity: 0, height: 0, marginBottom: 0 }}
								transition={{ duration: 0.2, ease: "easeInOut" }}
								className="overflow-hidden"
							>
								<div
									className={cn(
										"flex items-start gap-2 rounded-lg border px-3 py-2 text-sm",
										notice.type === "error"
											? "border-destructive/30 bg-destructive/10 text-destructive"
											: "border-positive/30 bg-positive/10 text-positive"
									)}
								>
									{notice.type === "error" ? (
										<CircleAlertIcon className="mt-0.5 size-4 shrink-0" />
									) : (
										<CircleCheckIcon className="mt-0.5 size-4 shrink-0" />
									)}
									<span>{notice.text}</span>
								</div>
							</motion.div>
						)}
					</AnimatePresence>

					<motion.div {...fadeUp()} className="space-y-2">
						<Button className="w-full" disabled={isSubmitting} onClick={handleGoogleSignIn} type="button">
							{pending === "google" ? (
								<LoaderCircleIcon data-icon="inline-start" className="animate-spin" />
							) : (
								<GoogleIcon data-icon="inline-start" />
							)}
							{pending === "google" ? "Connecting to Google…" : "Continue with Google"}
						</Button>
					</motion.div>

					<motion.div {...fadeUp()}>
						<AuthDivider>OR</AuthDivider>
					</motion.div>

					<motion.form layout className="space-y-2" transition={{ duration: 0.3, ease: "easeInOut" }} onSubmit={handleEmailSubmit}>
						<AnimatePresence initial={false}>
							{!isSignIn && (
								<motion.div
									key="name-field"
									initial={{ opacity: 0, height: 0, marginBottom: 0 }}
									animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
									exit={{ opacity: 0, height: 0, marginBottom: 0 }}
									transition={{ duration: 0.25, ease: "easeInOut" }}
									className="overflow-hidden"
								>
									<p className="text-start text-muted-foreground text-xs">
										Enter your full name
									</p>
									<InputGroup>
										<InputGroupInput
											onChange={(e) => setName(e.target.value)}
											placeholder="John Doe"
											required={!isSignIn}
											type="text"
											value={name}
										/>
										<InputGroupAddon align="inline-start">
											<UserIcon />
										</InputGroupAddon>
									</InputGroup>
								</motion.div>
							)}
						</AnimatePresence>

						<motion.div {...fadeUp()}>
							<p className="text-start text-muted-foreground text-xs">
								Enter your email address to {isSignIn ? "sign in" : "sign up"}
							</p>
							<InputGroup>
								<InputGroupInput
									onChange={(e) => setEmail(e.target.value)}
									placeholder="your.email@example.com"
									required
									type="email"
									value={email}
								/>
								<InputGroupAddon align="inline-start">
									<AtSignIcon />
								</InputGroupAddon>
							</InputGroup>
						</motion.div>

						<motion.div {...fadeUp()}>
							<p className="text-start text-muted-foreground text-xs">
								Enter your password
							</p>
							<InputGroup>
								<InputGroupInput
									onChange={(e) => setPassword(e.target.value)}
									placeholder="*****************"
									required
									type="password"
									value={password}
								/>
								<InputGroupAddon align="inline-start">
									<LockIcon />
								</InputGroupAddon>
							</InputGroup>
						</motion.div>

						<motion.div {...fadeUp()}>
							<Button className="w-full" disabled={isSubmitting} type="submit">
								{pending === "email" && (
									<LoaderCircleIcon data-icon="inline-start" className="animate-spin" />
								)}
								{pending === "email"
									? isSignIn
										? "Signing in…"
										: "Creating account…"
									: isSignIn
										? "Login With Email"
										: "Sign Up With Email"}
							</Button>
						</motion.div>
					</motion.form>

					<motion.p {...fadeUp()} className="text-center text-sm text-muted-foreground">
						{isSignIn ? "Don't have an account? " : "Already have an account? "}
						<button
							type="button"
							disabled={isSubmitting}
							onClick={() => switchMode(isSignIn ? "signup" : "signin")}
							className="underline underline-offset-4 hover:text-primary disabled:pointer-events-none disabled:opacity-60"
						>
							{isSignIn ? "Sign up" : "Sign in"}
						</button>
					</motion.p>

					<motion.p {...fadeUp()} className="text-muted-foreground text-sm">
						By clicking continue, you agree to our{" "}
						<a className="underline underline-offset-4 hover:text-primary" href="#">
							Terms of Service
						</a>{" "}
						and{" "}
						<a className="underline underline-offset-4 hover:text-primary" href="#">
							Privacy Policy
						</a>
						.
					</motion.p>
				</motion.div>
			</div>
        </main>
    );
}
