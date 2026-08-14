import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Every price in the app is Tanzanian Shillings — one formatter so the
// symbol, flag and grouping stay consistent everywhere money is shown.
// `decimals` defaults to 0 (shillings aren't normally shown with cents);
// pass 2 for per-unit prices that were entered with cents.
export function formatMoney(amount, { decimals = 0 } = {}) {
  const n = Number(amount) || 0;
  return `🇹🇿 TSh ${n.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}
