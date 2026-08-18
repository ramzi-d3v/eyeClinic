// components/inventory/add-medication-dialog.jsx
"use client";

import * as React from "react";
import { toast } from "sonner";
import { IconPill, IconPlus } from "@tabler/icons-react";

import { useMedicationBatches } from "@/lib/medication-batches-store";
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

const DEFAULT_MEDICATION = {
  drugName: "",
  form: "",
  dosage: "",
  quantity: "",
  unit: "Tablets",
  supplier: "",
  price: "",
  expiryDate: "",
  batchId: "",
  notes: "",
};

/**
 * AddMedicationDialog
 * Add a medication entry to an existing batch, or create a new batch for it.
 * Similar to AddItemDialog for glasses — user selects which batch to add to.
 */
export function AddMedicationDialog({ trigger }) {
  const { batches, addBatch, updateBatch } = useMedicationBatches();
  const { suppliers } = useInputs();

  const [open, setOpen] = React.useState(false);
  const [formData, setFormData] = React.useState(DEFAULT_MEDICATION);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      setFormData(DEFAULT_MEDICATION);
    }
  }, [open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.drugName.trim()) {
      toast.error("Drug name is required");
      return;
    }
    if (!formData.quantity || Number(formData.quantity) <= 0) {
      toast.error("Please enter a valid quantity");
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedBatchId = formData.batchId;

      if (selectedBatchId) {
        // Add to existing batch — update quantity
        const selectedBatch = batches.find((b) => b.id === selectedBatchId);
        if (!selectedBatch) {
          toast.error("Batch not found");
          setIsSubmitting(false);
          return;
        }

        const { didSucceed } = await updateBatch(selectedBatchId, {
          quantity: (Number(selectedBatch.quantity) || 0) + Number(formData.quantity),
          ...(formData.expiryDate && { expiryDate: formData.expiryDate }),
          ...(formData.price && { price: Number(formData.price) }),
          ...(formData.supplier && { supplier: formData.supplier }),
        });

        if (didSucceed) {
          toast.success(
            `${formData.quantity} ${formData.unit} added to batch ${selectedBatch.batchNumber}`
          );
        } else {
          toast.error("Failed to add to batch. Please try again.");
        }
      } else {
        // Create new batch
        // For new batch, all fields must be filled
        if (!formData.form || !formData.dosage) {
          toast.error("Form and dosage required for new batch");
          setIsSubmitting(false);
          return;
        }

        const { didSucceed } = await addBatch({
          batchNumber: `MED-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`,
          drugName: formData.drugName.trim(),
          form: formData.form,
          dosage: formData.dosage,
          quantity: Number(formData.quantity),
          unit: formData.unit || "Tablets",
          supplier: formData.supplier || "",
          price: formData.price ? Number(formData.price) : 0,
          expiryDate: formData.expiryDate || null,
          notes: formData.notes?.trim() || "",
          status: "Received",
          dispensed: 0,
        });

        if (didSucceed) {
          toast.success(`${formData.drugName} added as new batch`);
        } else {
          toast.error("Failed to create batch. Please try again.");
        }
      }

      setOpen(false);
    } catch (error) {
      console.error("Error adding medication:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerElement = trigger || (
    <Button size="sm" className="h-9 gap-1.5 px-3">
      <IconPlus className="size-4" />
      Add medication
    </Button>
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{triggerElement}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <IconPill className="size-5 text-primary" />
            Add medication
          </DialogTitle>
          <DialogDescription>
            Add medication to an existing batch, or create a new batch.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Batch selector — key part matching AddItemDialog */}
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
                <SelectValue placeholder="Create new batch" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">— Create new batch —</SelectItem>
                {batches.map((batch) => (
                  <SelectItem key={batch.id} value={batch.id}>
                    {batch.batchNumber} · {batch.drugName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Drug Name, Form, Dosage */}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="drugName" className="text-xs font-medium text-muted-foreground">
                Drug name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="drugName"
                placeholder="e.g., Amoxicillin"
                value={formData.drugName}
                onChange={(e) => handleChange("drugName", e.target.value)}
                disabled={isSubmitting}
                className="h-9"
              />
            </div>
            <div
              className="space-y-1.5"
              style={{ opacity: formData.batchId ? 0.6 : 1, pointerEvents: formData.batchId ? "none" : "auto" }}
            >
              <Label htmlFor="form" className="text-xs font-medium text-muted-foreground">
                Form {!formData.batchId && <span className="text-destructive">*</span>}
              </Label>
              <Input
                id="form"
                placeholder="e.g., Tablet, Liquid"
                value={formData.form}
                onChange={(e) => handleChange("form", e.target.value)}
                disabled={isSubmitting || !!formData.batchId}
                className="h-9"
              />
            </div>
            <div
              className="space-y-1.5"
              style={{ opacity: formData.batchId ? 0.6 : 1, pointerEvents: formData.batchId ? "none" : "auto" }}
            >
              <Label htmlFor="dosage" className="text-xs font-medium text-muted-foreground">
                Dosage {!formData.batchId && <span className="text-destructive">*</span>}
              </Label>
              <Input
                id="dosage"
                placeholder="e.g., 500mg"
                value={formData.dosage}
                onChange={(e) => handleChange("dosage", e.target.value)}
                disabled={isSubmitting || !!formData.batchId}
                className="h-9"
              />
            </div>
          </div>

          {/* Quantity & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="quantity" className="text-xs font-medium text-muted-foreground">
                Quantity to add <span className="text-destructive">*</span>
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
                  <SelectItem value="Tablets">Tablets</SelectItem>
                  <SelectItem value="Capsules">Capsules</SelectItem>
                  <SelectItem value="mL">mL (liquid)</SelectItem>
                  <SelectItem value="Vials">Vials</SelectItem>
                  <SelectItem value="Injections">Injections</SelectItem>
                  <SelectItem value="Boxes">Boxes</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Price & Supplier */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="price" className="text-xs font-medium text-muted-foreground">
                Price per unit (TSh)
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

          {/* Expiry Date */}
          <div className="space-y-1.5">
            <Label htmlFor="expiryDate" className="text-xs font-medium text-muted-foreground">
              Expiry date
            </Label>
            <Input
              id="expiryDate"
              type="date"
              value={formData.expiryDate}
              onChange={(e) => handleChange("expiryDate", e.target.value)}
              disabled={isSubmitting}
              className="h-9"
            />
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
              {isSubmitting ? "Adding…" : "Add medication"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
