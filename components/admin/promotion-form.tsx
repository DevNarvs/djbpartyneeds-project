"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Doc } from "@/convex/_generated/dataModel";
import type { PromotionType, PromotionApplicableTo } from "@/types";

interface PromotionFormData {
  code: string;
  type: PromotionType;
  value: number;
  minOrderAmount?: number;
  maxUses: number;
  applicableTo: PromotionApplicableTo;
  startDate: number;
  endDate: number;
  isActive: boolean;
}

interface PromotionFormProps {
  promotion?: Doc<"promotions"> | null;
  onSubmit: (data: PromotionFormData) => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

function toDateInputValue(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toISOString().split("T")[0];
}

export function PromotionForm({
  promotion,
  onSubmit,
  onCancel,
  isLoading = false,
}: PromotionFormProps) {
  const [code, setCode] = useState(promotion?.code ?? "");
  const [type, setType] = useState<PromotionType>(promotion?.type ?? "percentage");
  const [value, setValue] = useState(promotion?.value?.toString() ?? "");
  const [minOrderAmount, setMinOrderAmount] = useState(
    promotion?.minOrderAmount?.toString() ?? ""
  );
  const [maxUses, setMaxUses] = useState(promotion?.maxUses?.toString() ?? "100");
  const [applicableTo, setApplicableTo] = useState<PromotionApplicableTo>(
    promotion?.applicableTo ?? "all"
  );
  const [startDate, setStartDate] = useState(
    promotion?.startDate ? toDateInputValue(promotion.startDate) : toDateInputValue(Date.now())
  );
  const [endDate, setEndDate] = useState(
    promotion?.endDate
      ? toDateInputValue(promotion.endDate)
      : toDateInputValue(Date.now() + 30 * 24 * 60 * 60 * 1000)
  );
  const [isActive, setIsActive] = useState(promotion?.isActive ?? true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const valueNum = parseFloat(value);
    if (isNaN(valueNum) || valueNum <= 0) return;

    const maxUsesNum = parseInt(maxUses);
    if (isNaN(maxUsesNum) || maxUsesNum <= 0) return;

    const data: PromotionFormData = {
      code: code.trim().toUpperCase(),
      type,
      value: valueNum,
      maxUses: maxUsesNum,
      applicableTo,
      startDate: new Date(startDate).getTime(),
      endDate: new Date(endDate + "T23:59:59").getTime(),
      isActive,
    };

    const minAmount = parseFloat(minOrderAmount);
    if (!isNaN(minAmount) && minAmount > 0) {
      data.minOrderAmount = minAmount;
    }

    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="promo-code">Promo Code</Label>
        <Input
          id="promo-code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="e.g., PARTY20"
          className="uppercase"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="promo-type">Discount Type</Label>
          <Select value={type} onValueChange={(val) => setType(val as PromotionType)}>
            <SelectTrigger id="promo-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="percentage">Percentage (%)</SelectItem>
              <SelectItem value="fixed">Fixed Amount (₱)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="promo-value">
            {type === "percentage" ? "Discount (%)" : "Discount (₱)"}
          </Label>
          <Input
            id="promo-value"
            type="number"
            min="0"
            max={type === "percentage" ? "100" : undefined}
            step="1"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="promo-min">Min. Order Amount (₱, optional)</Label>
          <Input
            id="promo-min"
            type="number"
            min="0"
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            placeholder="No minimum"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="promo-max-uses">Max Uses</Label>
          <Input
            id="promo-max-uses"
            type="number"
            min="1"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="promo-applicable">Applicable To</Label>
        <Select
          value={applicableTo}
          onValueChange={(val) => setApplicableTo(val as PromotionApplicableTo)}
        >
          <SelectTrigger id="promo-applicable">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Bookings</SelectItem>
            <SelectItem value="equipment">Equipment Only</SelectItem>
            <SelectItem value="venue">Venue Only</SelectItem>
            <SelectItem value="decorations">Decorations</SelectItem>
            <SelectItem value="packages">Packages</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="promo-start">Start Date</Label>
          <Input
            id="promo-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="promo-end">End Date</Label>
          <Input
            id="promo-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="promo-active"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded border-border bg-background accent-primary"
        />
        <Label htmlFor="promo-active">Active</Label>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} className="btn-shimmer rounded-xl">
          {isLoading
            ? "Saving..."
            : promotion
              ? "Update Promotion"
              : "Create Promotion"}
        </Button>
      </div>
    </form>
  );
}
