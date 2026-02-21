"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { RENTAL_CATEGORIES, RENTAL_CATEGORY_LABELS } from "@/lib/constants";
import type { RentalCategory } from "@/types";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { Upload, X } from "lucide-react";

interface InventoryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editItem?: {
    _id: string;
    name: string;
    description: string;
    category: RentalCategory;
    pricePerDay: number;
    totalStock: number;
    specifications?: string;
    images: string[];
  } | null;
}

export function InventoryForm({
  open,
  onOpenChange,
  editItem,
}: InventoryFormProps) {
  const { sessionToken } = useAuth();
  const createItem = useMutation(api.rentalItems.create);
  const updateItem = useMutation(api.rentalItems.update);
  const generateUploadUrl = useMutation(api.storage.generateUploadUrl);

  const [isSubmitting, setIsSubmitting] = useState(false);
  // Track blob URLs for newly uploaded images (keyed by storageId)
  const [localPreviews, setLocalPreviews] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    name: editItem?.name ?? "",
    description: editItem?.description ?? "",
    category: (editItem?.category ?? "karaoke") as RentalCategory,
    pricePerDay: editItem?.pricePerDay ?? 0,
    totalStock: editItem?.totalStock ?? 1,
    specifications: editItem?.specifications ?? "",
    images: editItem?.images ?? [] as string[],
  });

  // Resolve storageIds to URLs for preview
  const resolvedUrls = useQuery(
    api.storage.getUrls,
    formData.images.length > 0 ? { storageIds: formData.images } : "skip"
  );

  // Reset form when editItem changes
  const resetForm = useCallback(() => {
    setFormData({
      name: editItem?.name ?? "",
      description: editItem?.description ?? "",
      category: (editItem?.category ?? "karaoke") as RentalCategory,
      pricePerDay: editItem?.pricePerDay ?? 0,
      totalStock: editItem?.totalStock ?? 1,
      specifications: editItem?.specifications ?? "",
      images: editItem?.images ?? [],
    });
  }, [editItem]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || !sessionToken) return;

    for (const file of Array.from(files)) {
      // Validate file type
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        toast.error("Only JPG, PNG, and WebP images are allowed");
        continue;
      }
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image must be less than 5MB");
        continue;
      }

      try {
        const uploadUrl = await generateUploadUrl({ sessionToken });
        const result = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });
        const { storageId } = await result.json();
        const blobUrl = URL.createObjectURL(file);
        setLocalPreviews((prev) => ({ ...prev, [storageId]: blobUrl }));
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, storageId],
        }));
      } catch {
        toast.error("Failed to upload image");
      }
    }
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken) return;

    if (!formData.name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (formData.pricePerDay <= 0) {
      toast.error("Price must be greater than 0");
      return;
    }
    if (formData.totalStock < 1) {
      toast.error("Stock must be at least 1");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editItem) {
        await updateItem({
          id: editItem._id as never,
          name: formData.name,
          description: formData.description,
          category: formData.category,
          pricePerDay: formData.pricePerDay,
          totalStock: formData.totalStock,
          specifications: formData.specifications || undefined,
          images: formData.images,
          sessionToken,
        });
        toast.success("Rental item updated");
      } else {
        await createItem({
          name: formData.name,
          description: formData.description,
          category: formData.category,
          pricePerDay: formData.pricePerDay,
          totalStock: formData.totalStock,
          specifications: formData.specifications || undefined,
          images: formData.images,
          sessionToken,
        });
        toast.success("Rental item created");
      }
      resetForm();
      onOpenChange(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Operation failed";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg elevated rounded-2xl">
        <DialogHeader>
          <DialogTitle>
            {editItem ? "Edit Rental Item" : "Add Rental Item"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Name</label>
            <Input
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
              placeholder="e.g., Karaoke Set"
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Describe the rental item..."
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Category</label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData((prev) => ({
                  ...prev,
                  category: value as RentalCategory,
                }))
              }
              disabled={isSubmitting}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RENTAL_CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {RENTAL_CATEGORY_LABELS[cat]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Price per Day (PHP)</label>
              <Input
                type="number"
                min="0"
                step="1"
                value={formData.pricePerDay || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    pricePerDay: Number(e.target.value),
                  }))
                }
                placeholder="0"
                disabled={isSubmitting}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Total Stock</label>
              <Input
                type="number"
                min="1"
                value={formData.totalStock || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    totalStock: Number(e.target.value),
                  }))
                }
                placeholder="1"
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">
              Specifications (optional)
            </label>
            <Input
              value={formData.specifications}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  specifications: e.target.value,
                }))
              }
              placeholder="e.g., Includes 2 mics, speaker, screen"
              disabled={isSubmitting}
            />
          </div>

          {/* Image Upload */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Images</label>
            <div className="flex flex-wrap gap-2">
              {formData.images.map((storageId, idx) => {
                const previewUrl =
                  localPreviews[storageId] ??
                  resolvedUrls?.[idx] ??
                  "/placeholder-item.svg";
                return (
                <div
                  key={idx}
                  className="relative h-20 w-20 overflow-hidden rounded-md border"
                >
                  <img
                    src={previewUrl}
                    alt={`Upload ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute right-0.5 top-0.5 rounded-full bg-destructive p-0.5 text-destructive-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
                );
              })}
              <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-muted-foreground/25 hover:border-primary/50">
                <Upload className="h-5 w-5 text-muted-foreground" />
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={isSubmitting}
                />
              </label>
            </div>
            <p className="text-xs text-muted-foreground">
              JPG, PNG, WebP. Max 5MB each.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="btn-shimmer rounded-xl">
              {isSubmitting
                ? "Saving..."
                : editItem
                  ? "Update Item"
                  : "Create Item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
