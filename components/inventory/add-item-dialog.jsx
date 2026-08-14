// components/inventory/add-item-dialog.jsx
"use client";

import * as React from "react";
import { toast } from "sonner";
import { IconPackage, IconPlus } from "@tabler/icons-react";

import { useInventory } from "@/lib/inventory-store";
import { useInputs } from "@/lib/inputLib";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const DEFAULT_ITEM = {
  sku: "",
  model: "",
  category: "",
  brand: "",
  supplier: "",
  batchId: "",
  stock: "",
  costPrice: "",
  price: "",
  notes: "",
};

/**
 * AddItemDialog
 * Registers one product (glasses, frame, or spectacle) and — the whole
 * point of the dialog — lets you pick which batch it belongs to, the same
 * way medication lines attach to a medication batch. `categoryFilter` locks
 * the category when opened from a single-category page (Glasses/Frame/
 * Spectacles) so the item lands in the right list without asking twice.
 */
export function AddItemDialog({ categoryFilter, trigger }) {
  const { addItem, batches } = useInventory();
  const { categories, brands, suppliers } = useInputs();

  const [open, setOpen] = React.useState(false);
  const [formData, setFormData] = React.useState(DEFAULT_ITEM);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setFormData({ ...DEFAULT_ITEM, category: categoryFilter || "" });
    }
  }, [open, categoryFilter]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.model.trim()) {
      toast.error("Model name is required");
      return;
    }
    if (!categoryFilter && !formData.category) {
      toast.error("Please select a category");
      return;
    }

    setIsSubmitting(true);
    try {
      const item = addItem({
        sku: formData.sku.trim() || undefined,
        model: formData.model.trim(),
        category: categoryFilter || formData.category,
        brand: formData.brand || "",
        supplier: formData.supplier || "",
        batchId: formData.batchId || null,
        stock: formData.stock ? Number(formData.stock) : 0,
        reorderLevel: 0,
        costPrice: formData.costPrice || "0",
        price: formData.price || "0",
        notes: formData.notes?.trim() || "",
      });

      const batch = batches.find((b) => b.id === formData.batchId);
      toast.success(
        batch ? `${item.model} added to batch ${batch.batchNumber}` : `${item.model} added`
      );
      setOpen(false);
    } catch (error) {
      console.error("Error adding item:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerElement = trigger || (
    <Button size="sm" className="h-9 gap-1.5 px-3">
      <IconPlus className="size-4" />
      New item
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>{triggerElement}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconPackage className="size-5 text-primary" />
            Add item
          </DialogTitle>
          <DialogDescription>
            Register a product and assign it to a batch — or leave it unassigned for now.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Model & SKU */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="model" className="text-xs font-medium text-muted-foreground">
                Model name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="model"
                placeholder="e.g., Aviator classic"
                value={formData.model}
                onChange={(e) => handleChange("model", e.target.value)}
                disabled={isSubmitting}
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sku" className="text-xs font-medium text-muted-foreground">
                SKU
              </Label>
              <Input
                id="sku"
                placeholder="e.g., RB-AV-001"
                value={formData.sku}
                onChange={(e) => handleChange("sku", e.target.value)}
                disabled={isSubmitting}
                className="h-9"
              />
            </div>
          </div>

          {/* Category & Batch — the batch picker is the reason this dialog exists */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="category" className="text-xs font-medium text-muted-foreground">
                Category {!categoryFilter && <span className="text-destructive">*</span>}
              </Label>
              {categoryFilter ? (
                <Input value={categoryFilter} disabled className="h-9" />
              ) : (
                <Select
                  value={formData.category}
                  onValueChange={(value) => handleChange("category", value)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger id="category" className="h-9 min-w-0 w-full">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="batchId" className="text-xs font-medium text-muted-foreground">
                Batch
              </Label>
              <Select
                value={formData.batchId}
                onValueChange={(value) => handleChange("batchId", value)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="batchId" className="h-9 min-w-0 w-full">
                  <SelectValue placeholder="Unassigned" />
                </SelectTrigger>
                <SelectContent>
                  {batches.map((batch) => (
                    <SelectItem key={batch.id} value={batch.id}>
                      {batch.batchNumber} · {batch.category || "Glasses"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Brand & Supplier */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="brand" className="text-xs font-medium text-muted-foreground">
                Brand
              </Label>
              <Select
                value={formData.brand}
                onValueChange={(value) => handleChange("brand", value)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="brand" className="h-9 min-w-0 w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {brands?.map((brand) => (
                    <SelectItem key={brand} value={brand}>
                      {brand}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="supplier" className="text-xs font-medium text-muted-foreground">
                Supplier
              </Label>
              <Select
                value={formData.supplier}
                onValueChange={(value) => handleChange("supplier", value)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="supplier" className="h-9 min-w-0 w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers?.map((supplier) => (
                    <SelectItem key={supplier} value={supplier}>
                      {supplier}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Stock, Cost price, Selling price */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="stock" className="text-xs font-medium text-muted-foreground">
                Stock
              </Label>
              <Input
                id="stock"
                type="number"
                min="0"
                placeholder="0"
                value={formData.stock}
                onChange={(e) => handleChange("stock", e.target.value)}
                disabled={isSubmitting}
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="costPrice" className="text-xs font-medium text-muted-foreground">
                Cost price per item (TSh)
              </Label>
              <Input
                id="costPrice"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={formData.costPrice}
                onChange={(e) => handleChange("costPrice", e.target.value)}
                disabled={isSubmitting}
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="price" className="text-xs font-medium text-muted-foreground">
                Selling price per item (TSh)
              </Label>
              <Input
                id="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => handleChange("price", e.target.value)}
                disabled={isSubmitting}
                className="h-9"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="notes" className="text-xs font-medium text-muted-foreground">
              Notes
            </Label>
            <Textarea
              id="notes"
              placeholder="Optional"
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              disabled={isSubmitting}
              className="min-h-[60px] resize-none"
            />
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-1.5">
              <IconPlus className="size-4" />
              {isSubmitting ? "Adding…" : "Add item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
