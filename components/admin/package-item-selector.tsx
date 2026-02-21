"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RENTAL_CATEGORY_LABELS } from "@/lib/constants";
import type { RentalCategory } from "@/types";
import { Plus, Trash2 } from "lucide-react";
import { Doc } from "@/convex/_generated/dataModel";

export interface SelectedItem {
  rentalItemId: string;
  quantity: number;
}

interface PackageItemSelectorProps {
  rentalItems: Doc<"rentalItems">[];
  selectedItems: SelectedItem[];
  onChange: (items: SelectedItem[]) => void;
}

export function PackageItemSelector({
  rentalItems,
  selectedItems,
  onChange,
}: PackageItemSelectorProps) {
  const availableItems = rentalItems.filter(
    (item) =>
      item.isActive &&
      !selectedItems.some((si) => si.rentalItemId === item._id)
  );

  const addItem = () => {
    if (availableItems.length === 0) return;
    onChange([
      ...selectedItems,
      { rentalItemId: availableItems[0]._id, quantity: 1 },
    ]);
  };

  const removeItem = (index: number) => {
    onChange(selectedItems.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof SelectedItem, value: string | number) => {
    const updated = [...selectedItems];
    if (field === "quantity") {
      updated[index] = { ...updated[index], quantity: Math.max(1, Number(value)) };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    onChange(updated);
  };

  const getItemName = (rentalItemId: string) => {
    const item = rentalItems.find((ri) => ri._id === rentalItemId);
    if (!item) return "Unknown";
    const categoryLabel = RENTAL_CATEGORY_LABELS[item.category as RentalCategory] ?? item.category;
    return `${item.name} (${categoryLabel}) - ₱${item.pricePerDay.toLocaleString()}/day`;
  };

  return (
    <div className="space-y-3">
      {selectedItems.map((si, index) => (
        <div key={index} className="flex items-center gap-2 rounded-xl hover:bg-muted/40 p-3">
          <Select
            value={si.rentalItemId}
            onValueChange={(val) => updateItem(index, "rentalItemId", val)}
          >
            <SelectTrigger className="flex-1">
              <SelectValue>{getItemName(si.rentalItemId)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {rentalItems
                .filter(
                  (item) =>
                    item.isActive &&
                    (item._id === si.rentalItemId ||
                      !selectedItems.some((s) => s.rentalItemId === item._id))
                )
                .map((item) => (
                  <SelectItem key={item._id} value={item._id}>
                    {item.name} ({RENTAL_CATEGORY_LABELS[item.category as RentalCategory]}) - ₱
                    {item.pricePerDay.toLocaleString()}/day
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          <Input
            type="number"
            min={1}
            value={si.quantity}
            onChange={(e) => updateItem(index, "quantity", e.target.value)}
            className="w-20"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => removeItem(index)}
          >
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={addItem}
        disabled={availableItems.length === 0}
      >
        <Plus className="mr-2 h-4 w-4" />
        Add Item
      </Button>
    </div>
  );
}
