import { RailLinksProvider } from "@/lib/inputLib";

// /admin/rail-links renders the Inputs master-data editor (components/
// inventory/input-manager.jsx) outside the /shop route tree, so it needs its
// own mount of RailLinksProvider. Safe to mount alongside the one in
// app/shop/layout.js: RailLinksProvider only warms the shared Firestore cache
// in context/app-data-context.jsx on mount (ensureCollection is idempotent),
// it doesn't own any state of its own — unlike Inventory/Defects/Services,
// which is why those three can't be scoped the same way.
export default function AdminLayout({ children }) {
	return <RailLinksProvider>{children}</RailLinksProvider>;
}
