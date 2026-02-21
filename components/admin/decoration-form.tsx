"use client";

import { useState } from "react";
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
import { Doc } from "@/convex/_generated/dataModel";
import { DecorationCategory } from "@/types";

const categoryOptions: { value: DecorationCategory; label: string }[] = [
  { value: "birthday", label: "Birthday" },
  { value: "wedding", label: "Wedding" },
  { value: "corporate", label: "Corporate" },
  { value: "kids", label: "Kids Party" },
  { value: "holiday", label: "Holiday" },
  { value: "custom", label: "Custom" },
];

interface DecorationFormData {
  name: string;
  description: string;
  category: DecorationCategory;
  price: number;
  includedItems: string[];
  isActive: boolean;
}

interface DecorationFormProps {
  decoration?: Doc<"decorations"> | null;
  onSubmit: (data: DecorationFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

export function DecorationForm({
  decoration,
  onSubmit,
  onCancel,
  isLoading = false,
}: DecorationFormProps) {
  const [name, setName] = useState(decoration?.name ?? "");
  const [description, setDescription] = useState(decoration?.description ?? "");
  const [category, setCategory] = useState<DecorationCategory>(
    decoration?.category ?? "birthday"
  );
  const [price, setPrice] = useState(decoration?.price?.toString() ?? "");
  const [includedItemsText, setIncludedItemsText] = useState(
    decoration?.includedItems?.join("\n") ?? ""
  );
  const [isActive, setIsActive] = useState(decoration?.isActive ?? true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const priceNum = parseFloat(price);
    if (isNaN(priceNum) || priceNum < 0) {
      return;
    }

    const includedItems = includedItemsText
      .split("\n")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    await onSubmit({
      name: name.trim(),
      description: description.trim(),
      category,
      price: priceNum,
      includedItems,
      isActive,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Birthday Balloon Package"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the decoration package..."
          rows={3}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={category} onValueChange={(val) => setCategory(val as DecorationCategory)}>
            <SelectTrigger id="category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categoryOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="price">Price (₱)</Label>
          <Input
            id="price"
            type="number"
            min="0"
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="0"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="includedItems">Included Items (one per line)</Label>
        <Textarea
          id="includedItems"
          value={includedItemsText}
          onChange={(e) => setIncludedItemsText(e.target.value)}
          placeholder={"20 balloons\n1 banner\nTable centerpieces"}
          rows={4}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isActive"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded border-border bg-background accent-primary"
        />
        <Label htmlFor="isActive">Active (visible to clients)</Label>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} className="btn-shimmer rounded-xl">
          {isLoading
            ? "Saving..."
            : decoration
              ? "Update Decoration"
              : "Create Decoration"}
        </Button>
      </div>
    </form>
  );
}
