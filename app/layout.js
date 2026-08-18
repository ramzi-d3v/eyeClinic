import { Inter, Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/appshell/sonner-toaster"
import { TooltipProvider } from "@/components/ui/tooltip"
import { AuthProvider } from "@/context/auth-context"
import { AppDataProvider } from "@/context/app-data-context"
import { ThemeProvider } from "@/components/appshell/theme-provider"
import { ToastProvider } from "@/context/toast-context"
import { ToastContainer } from "@/components/appshell/toast"
import { ServicesProvider } from "@/lib/services-store"

// Inter for body copy — the de-facto standard UI font, so the app reads as
// a real product rather than a default-font prototype.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Plus Jakarta Sans for headings — a distinct, slightly geometric grotesk so
// titles read as titles at a glance instead of just "bold body text".
const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "St. Thomas UHC Eye Clinic",
  description: "Clinic and shop operations portal for St. Thomas UHC Eye Clinic.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      // The theme class is toggled client-side by ThemeProvider (via
      // next-themes), so the server-rendered markup won't match the client's
      // first paint once a preference is stored — expected, not a bug.
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakartaSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          disableTransitionOnChange
          // The theme toggle only ever flips between "light" and "dark" (see
          // ThemeSwitcher) — there's no three-way "system" option in the UI,
          // so enabling system detection would only ever matter on a first
          // visit, and only to potentially override the light default this
          // app is meant to open in. Disabled so "light by default" holds
          // regardless of the visitor's OS theme.
          enableSystem={false}
        >
          <AuthProvider>
            <AppDataProvider>
              <ToastProvider>
                <TooltipProvider>
                  {/*
                    ServicesProvider is the one domain store still mounted
                    here rather than in a section layout: /shop/reports reads
                    live appointment data from it (see components/services/
                    reports-view.jsx), and it isn't Firestore-backed, so a
                    second mount under /services would diverge from this one
                    instead of sharing it. Everything else lives in
                    app/shop/layout.js or app/admin/layout.js — see the
                    comments there.
                  */}
                  <ServicesProvider>
                    {children}
                    <Toaster />
                    <ToastContainer />
                  </ServicesProvider>
                </TooltipProvider>
              </ToastProvider>
            </AppDataProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
