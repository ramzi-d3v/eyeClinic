"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// Thin wrapper so the provider is a client component while layout.js (a
// server component) can still import it directly.
export function ThemeProvider({ children, ...props }) {
	return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
