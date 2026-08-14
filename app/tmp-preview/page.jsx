// TEMPORARY visual-verification route — delete after screenshotting.
//
// Renders Shop components outside the /shop route tree, so the providers
// they need (see app/shop/layout.js) aren't inherited automatically —
// wrapped locally here instead of adding a layout.js for a route that's
// meant to be deleted.
import { InventoryProvider } from "@/lib/inventory-store";
import { DefectsProvider } from "@/lib/defects-store";
import { PurchaseOrdersProvider } from "@/lib/purchase-orders-store";
import { ShopDashboard } from "@/components/appshell/shop-dashboard";

export default function PreviewPage() {
	return (
		<InventoryProvider>
			<DefectsProvider>
				<PurchaseOrdersProvider>
					<div className="p-6">
						<ShopDashboard />
					</div>
				</PurchaseOrdersProvider>
			</DefectsProvider>
		</InventoryProvider>
	);
}
