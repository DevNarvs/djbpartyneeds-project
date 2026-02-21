"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PackageItemSelector, SelectedItem } from "./package-item-selector";
import { Doc, Id } from "@/convex/_generated/dataModel";

interface PackageFormData {
  name: string;
  description: string;
  items: { rentalItemId: Id<"rentalItems">; quantity: number }[];
  decorationId?: Id<"decorations">;
  includesVenue: boolean;
  packagePrice: number;
  isActive: boolean;
}

interface PackageFormProps {
  pkg?: Doc<"packages"> | null;
  onSubmit: (data: PackageFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function PackageForm({
  pkg,
  onSubmit,
  onCancel,
  isLoading = false,
}: PackageFormProps) {
  const rentalItems = useQuery(api.rentalItems.list, { activeOnly: true });
  const decorations = useQuery(api.decorations.listDecorations, {});

  const [name, setName] = useState(pkg?.name ?? "");
  const [description, setDescription] = useState(pkg?.description ?? "");
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>(
    pkg?.items?.map((item) => ({
      rentalItemId: item.rentalItemId,
      quantity: item.quantity,
    })) ?? []
  );
  const [decorationId, setDecorationId] = useState<string>(
    pkg?.decorationId ?? "none"
  );
  const [includesVenue, setIncludesVenue] = useState(pkg?.includesVenue ?? false);
  const [packagePrice, setPackagePrice] = useState(
    pkg?.packagePrice?.toString() ?? ""
  );
  const [isActive, setIsActive] = useState(pkg?.isActive ?? true);

  const activeDecorations = decorations?.filter((d) => d.isActive);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const priceNum = parseFloat(packagePrice);
    if (isNaN(priceNum) || priceNum < 0) return;
    if (selectedItems.length === 0) return;

    const formData: PackageFormData = {
      name: name.trim(),
      description: description.trim(),
      items: selectedItems.map((si) => ({
        rentalItemId: si.rentalItemId as Id<"rentalItems">,
        quantity: si.quantity,
      })),
      includesVenue,
      packagePrice: priceNum,
      isActive,
    };

    if (decorationId !== "none") {
      formData.decorationId = decorationId as Id<"decorations">;
    }

    await onSubmit(formData);
  };

  if (rentalItems === undefined || decorations === undefined) {
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="pkg-name">Package Name</Label>
        <Input
          id="pkg-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Birthday Party Package"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="pkg-description">Description</Label>
        <Textarea
          id="pkg-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what this package offers..."
          rows={3}
          required
        />
      </div>

      <div className="space-y-2">
        <Label>Included Rental Items</Label>
        <PackageItemSelector
          rentalItems={rentalItems}
          selectedItems={selectedItems}
          onChange={setSelectedItems}
        />
        {selectedItems.length === 0 && (
          <p className="text-xs text-destructive">
            At least one rental item is required.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="pkg-decoration">Decoration Package (optional)</Label>
        <Select value={decorationId} onValueChange={setDecorationId}>
          <SelectTrigger id="pkg-decoration">
            <SelectValue placeholder="No decoration" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">No decoration</SelectItem>
            {activeDecorations?.map((dec) => (
              <SelectItem key={dec._id} value={dec._id}>
                {dec.name} - ₱{dec.price.toLocaleString()}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="pkg-price">Package Price (₱)</Label>
          <Input
            id="pkg-price"
            type="number"
            min="0"
            step="1"
            value={packagePrice}
            onChange={(e) => setPackagePrice(e.target.value)}
            placeholder="0"
            required
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="pkg-venue"
            checked={includesVenue}
            onChange={(e) => setIncludesVenue(e.target.checked)}
            className="h-4 w-4 rounded border-border bg-background accent-primary"
          />
          <Label htmlFor="pkg-venue">Includes venue</Label>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="pkg-active"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="h-4 w-4 rounded border-border bg-background accent-primary"
          />
          <Label htmlFor="pkg-active">Active (visible to clients)</Label>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading || selectedItems.length === 0} className="btn-shimmer rounded-xl">
          {isLoading
            ? "Saving..."
            : pkg
              ? "Update Package"
              : "Create Package"}
        </Button>
      </div>
    </form>
  );
}
