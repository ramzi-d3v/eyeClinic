import { ShopProvider } from "@/lib/shop-store";
import { InventoryProvider } from "@/lib/inventory-store";
import { StorageLocationsProvider } from "@/lib/storage-locations-store";
import { MedicationBatchesProvider } from "@/lib/medication-batches-store";
import { RailLinksProvider } from "@/lib/inputLib";
import { DefectsProvider } from "@/lib/defects-store";
import { PurchaseOrdersProvider } from "@/lib/purchase-orders-store";

// Every store the Shop dashboard needs, scoped here instead of the root
// layout so pages outside /shop don't mount stores they never touch.
export default function ShopLayout({ children }) {
	return (
		<ShopProvider>
			<InventoryProvider>
				<StorageLocationsProvider>
					<MedicationBatchesProvider>
						<RailLinksProvider>
							<DefectsProvider>
								<PurchaseOrdersProvider>{children}</PurchaseOrdersProvider>
							</DefectsProvider>
						</RailLinksProvider>
					</MedicationBatchesProvider>
				</StorageLocationsProvider>
			</InventoryProvider>
		</ShopProvider>
	);
}
