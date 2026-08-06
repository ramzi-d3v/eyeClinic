"use client";

// Remembers which business an admin picked on the full-screen step, so they
// land straight in that dashboard on subsequent visits instead of being asked
// again. Cleared from the avatar menu ("Switch business") to go back to the
// picker. A cookie rather than localStorage so it matches how the auth token
// is already stored, and survives a full reload the same way.
import Cookies from "js-cookie";

const COOKIE_NAME = "activeBusiness";

export function getActiveBusiness() {
	return Cookies.get(COOKIE_NAME) ?? null;
}

export function setActiveBusiness(title) {
	Cookies.set(COOKIE_NAME, title, { path: "/", expires: 30 });
}

export function clearActiveBusiness() {
	Cookies.remove(COOKIE_NAME, { path: "/" });
}
