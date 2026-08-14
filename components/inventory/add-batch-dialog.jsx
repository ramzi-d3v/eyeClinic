// components/inventory/add-batch-dialog.jsx
"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  IconCircleCheck,
  IconPackage,
  IconPlus,
  IconTruck,
  IconX,
  IconRefresh,
} from "@tabler/icons-react";

import { useShop } from "@/lib/shop-store";
import { useStorageLocations, locationLabel } from "@/lib/storage-locations-store";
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
import { cn } from "@/lib/utils";
import { useInputs } from "@/lib/inputLib";

const STATUS_OPTIONS = [
  { value: "In transit", label: "In transit", icon: IconTruck, color: "blue" },
  { value: "Received", label: "Received", icon: IconCircleCheck, color: "green" },
];

const DEFAULT_BATCH = {
  batchNumber: "",
  modelName: "",
  category: "",
  quantity: "",
  unit: "",
  status: "In transit",
  supplier: "",
  brand: "",
  color: "",
  coated: "",
  storageLocationId: "",
  notes: "",
  receivedDate: "",
  buyingPrice: "",
  sellingPrice: "",
};

export function AddBatchDialog({
  batch = null,
  trigger,
  onSuccess,
  onOpenChange: externalOnOpenChange
}) {
  const { addBatch, updateBatch } = useShop();
  const { categories, units, suppliers, brands, colors, coatings } = useInputs();
  const { locations } = useStorageLocations();

  const [open, setOpen] = React.useState(false);
  const [formData, setFormData] = React.useState(DEFAULT_BATCH);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const isEditing = !!batch;

  React.useEffect(() => {
    if (open) {
      if (batch) {
        setFormData({
          batchNumber: batch.batchNumber || "",
          modelName: batch.modelName || "",
          category: batch.category || "",
          quantity: batch.quantity?.toString() || "",
          unit: batch.unit || "",
          status: batch.status || "Pending",
          supplier: batch.supplier || "",
          brand: batch.brand || "",
          color: batch.color || "",
          coated: batch.coated || "",
          storageLocationId: batch.storageLocationId || "",
          notes: batch.notes || "",
          receivedDate: batch.receivedDate || "",
          buyingPrice: batch.buyingPrice?.toString() || "",
          sellingPrice: batch.sellingPrice?.toString() || "",
        });
      } else {
        setFormData(DEFAULT_BATCH);
      }
    }
  }, [open, batch]);

  const handleOpenChange = React.useCallback(
    (newOpen) => {
      setOpen(newOpen);
      if (externalOnOpenChange) {
        externalOnOpenChange(newOpen);
      }
    },
    [externalOnOpenChange]
  );

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (!formData.batchNumber.trim()) {
        toast.error("Batch number is required");
        setIsSubmitting(false);
        return;
      }

      if (!formData.category) {
        toast.error("Please select a category");
        setIsSubmitting(false);
        return;
      }

      if (!formData.quantity || Number(formData.quantity) <= 0) {
        toast.error("Please enter a valid quantity");
        setIsSubmitting(false);
        return;
      }

      const data = {
        batchNumber: formData.batchNumber.trim(),
        modelName: formData.modelName?.trim() || "",
        category: formData.category,
        quantity: Number(formData.quantity),
        unit: formData.unit || "Pieces",
        status: formData.status,
        supplier: formData.supplier || "",
        brand: formData.brand || "",
        color: formData.color || "",
        coated: formData.coated || "",
        storageLocationId: formData.storageLocationId || "",
        notes: formData.notes?.trim() || "",
        receivedDate: formData.status === "Received" ? new Date().toISOString().slice(0, 10) : null,
        buyingPrice: formData.buyingPrice ? Number(formData.buyingPrice) : 0,
        sellingPrice: formData.sellingPrice ? Number(formData.sellingPrice) : 0,
      };

      let result;
      if (isEditing && batch) {
        result = await updateBatch(batch.id, data);
        if (result.didSucceed) {
          toast.success(`Batch ${batch.batchNumber} updated successfully`);
        }
      } else {
        result = await addBatch(data);
        if (result.didSucceed) {
          toast.success(`Batch ${data.batchNumber} created successfully`);
        }
      }

      if (result.didSucceed) {
        handleOpenChange(false);
        if (onSuccess) onSuccess();
      } else {
        toast.error(result.error || (isEditing ? "Failed to update batch" : "Failed to create batch"));
      }
    } catch (error) {
      console.error("Error submitting batch:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusDisplay = (status) => {
    const option = STATUS_OPTIONS.find(o => o.value === status);
    if (!option) return null;
    const Icon = option.icon;
    return {
      icon: <Icon className="size-3.5" />,
      color: `bg-${option.color}-500/10 text-${option.color}-600 dark:text-${option.color}-400`,
    };
  };

  const generateBatchNumber = React.useCallback(() => {
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    const randomNum = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
    const batchNum = `BATCH-${year}-${timestamp}${randomNum}`;
    handleChange("batchNumber", batchNum);
  }, []);

  const triggerElement = trigger || (
    <Button size="sm" className="gap-1.5">
      <IconPlus className="size-4" />
      New batch
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger>{triggerElement}</DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconPackage className="size-5 text-primary" />
            {isEditing ? `Edit Batch ${batch?.batchNumber}` : "Create New Batch"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the batch details below."
              : "Enter the details for the new batch."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Batch Number & Model Name Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="batchNumber" className="text-xs font-medium text-muted-foreground">
                Batch Number <span className="text-destructive">*</span>
              </Label>
              <div className="flex gap-2">
                <Input
                  id="batchNumber"
                  placeholder="e.g., BATCH-2024-001"
                  value={formData.batchNumber}
                  onChange={(e) => handleChange("batchNumber", e.target.value)}
                  disabled={isSubmitting}
                  className="h-9 flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={generateBatchNumber}
                  disabled={isSubmitting}
                  className="h-9 px-2"
                  title="Auto-generate batch number"
                >
                  <IconRefresh className="size-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="modelName" className="text-xs font-medium text-muted-foreground">
                Model Name
              </Label>
              <Input
                id="modelName"
                placeholder="e.g., Model X"
                value={formData.modelName}
                onChange={(e) => handleChange("modelName", e.target.value)}
                disabled={isSubmitting}
                className="h-9"
              />
            </div>
          </div>

          {/* Category & Status Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="category" className="text-xs font-medium text-muted-foreground">
                Category <span className="text-destructive">*</span>
              </Label>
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
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="status" className="text-xs font-medium text-muted-foreground">
                Status
              </Label>
              <Select
                value={formData.status}
                onValueChange={(value) => handleChange("status", value)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="status" className="h-9 min-w-0 w-full">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((opt) => {
                    const display = getStatusDisplay(opt.value);
                    return (
                      <SelectItem key={opt.value} value={opt.value}>
                        <div className="flex items-center gap-2">
                          {display?.icon}
                          <span>{opt.label}</span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Buying Price & Selling Price Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="buyingPrice" className="text-xs font-medium text-muted-foreground">
                Buying Price per Unit (TSh)
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                  TSh
                </span>
                <Input
                  id="buyingPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.buyingPrice}
                  onChange={(e) => handleChange("buyingPrice", e.target.value)}
                  disabled={isSubmitting}
                  className="h-9 pl-12"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sellingPrice" className="text-xs font-medium text-muted-foreground">
                Selling Price per Unit (TSh)
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                  TSh
                </span>
                <Input
                  id="sellingPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.sellingPrice}
                  onChange={(e) => handleChange("sellingPrice", e.target.value)}
                  disabled={isSubmitting}
                  className="h-9 pl-12"
                />
              </div>
            </div>
          </div>

          {/* Quantity & Unit Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="quantity" className="text-xs font-medium text-muted-foreground">
                Quantity <span className="text-destructive">*</span>
              </Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                placeholder="e.g., 100"
                value={formData.quantity}
                onChange={(e) => handleChange("quantity", e.target.value)}
                disabled={isSubmitting}
                className="h-9"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="unit" className="text-xs font-medium text-muted-foreground">
                Unit
              </Label>
              <Select
                value={formData.unit}
                onValueChange={(value) => handleChange("unit", value)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="unit" className="h-9 min-w-0 w-full">
                  <SelectValue placeholder="Select unit" />
                </SelectTrigger>
                <SelectContent>
                  {units.map((unit) => (
                    <SelectItem key={unit} value={unit}>
                      {unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Supplier, Brand, Color - 3 Column Row */}
          <div className="grid grid-cols-3 gap-3">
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
              <Label htmlFor="color" className="text-xs font-medium text-muted-foreground">
                Color
              </Label>
              <Select
                value={formData.color}
                onValueChange={(value) => handleChange("color", value)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="color" className="h-9 min-w-0 w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {colors?.map((color) => (
                    <SelectItem key={color} value={color}>
                      {color}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Coated & Storage Location - 2 Column Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="coated" className="text-xs font-medium text-muted-foreground">
                Coated
              </Label>
              <Select
                value={formData.coated}
                onValueChange={(value) => handleChange("coated", value)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="coated" className="h-9 min-w-0 w-full">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {coatings?.map((coating) => (
                    <SelectItem key={coating} value={coating}>
                      {coating}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="storageLocationId" className="text-xs font-medium text-muted-foreground">
                Storage Location
              </Label>
              <Select
                value={formData.storageLocationId}
                onValueChange={(value) => handleChange("storageLocationId", value)}
                disabled={isSubmitting}
              >
                <SelectTrigger id="storageLocationId" className="h-9 min-w-0 w-full">
                  <SelectValue placeholder="Select location">
                    {(value) => {
                      const selected = locations?.find((location) => location.id === value);
                      return selected ? locationLabel(selected) : "Select location";
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {locations?.map((location) => (
                    <SelectItem key={location.id} value={location.id}>
                      {location.room} · Shelf {location.shelf}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <Label htmlFor="notes" className="text-xs font-medium text-muted-foreground">
              Notes
            </Label>
            <Textarea
              id="notes"
              placeholder="Additional notes about this batch..."
              value={formData.notes}
              onChange={(e) => handleChange("notes", e.target.value)}
              disabled={isSubmitting}
              className="min-h-[60px] resize-none"
            />
          </div>

          {/* Current Status Display (Edit mode only) */}
          {isEditing && batch?.status && (
            <div className="rounded-md bg-muted/30 p-3">
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Current status:</span>
                <div
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium",
                    getStatusDisplay(batch.status)?.color || "bg-muted text-muted-foreground"
                  )}
                >
                  {getStatusDisplay(batch.status)?.icon}
                  {batch.status}
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-1.5">
              {isSubmitting ? (
                <>
                  <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  {isEditing ? "Updating..." : "Creating..."}
                </>
              ) : (
                <>
                  <IconPlus className="size-4" />
                  {isEditing ? "Update Batch" : "Create Batch"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}