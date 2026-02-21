"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Check, Tag, X } from "lucide-react";
import type { BookingType } from "@/types";

interface PromoCodeInputProps {
  currentCode: string;
  bookingType: BookingType;
  orderAmount: number;
  discountAmount: number;
  onApply: (code: string, discountAmount: number) => void;
  onRemove: () => void;
}

export function PromoCodeInput({
  currentCode,
  bookingType,
  orderAmount,
  discountAmount,
  onApply,
  onRemove,
}: PromoCodeInputProps) {
  const [code, setCode] = useState(currentCode);
  const isApplied = !!currentCode;

  // Validate the code in real-time when user types
  const validation = useQuery(
    api.promotions.validatePromoCode,
    code.trim().length >= 3 && !isApplied
      ? {
          code: code.trim().toUpperCase(),
          orderAmount,
          bookingType,
        }
      : "skip"
  );

  const handleApply = () => {
    if (!code.trim()) {
      toast.error("Please enter a promo code");
      return;
    }

    if (validation && validation.valid && validation.discountAmount) {
      onApply(code.trim().toUpperCase(), validation.discountAmount);
      toast.success(`Promo code applied! ${validation.description}`);
    } else if (validation && !validation.valid) {
      toast.error(validation.error ?? "Invalid promo code");
    } else {
      toast.error("Please enter a valid promo code");
    }
  };

  const handleRemove = () => {
    setCode("");
    onRemove();
  };

  return (
    <Card className="elevated rounded-2xl">
      <CardContent className="p-4">
        <div className="flex items-center gap-2">
          <Tag className="h-5 w-5 text-muted-foreground" />
          <h3 className="font-medium">Promo Code</h3>
        </div>

        {isApplied ? (
          <div className="mt-4">
            <div className="flex items-center justify-between rounded-xl bg-green-50 border border-green-200 px-3 py-2">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-600">
                  Code &quot;{currentCode}&quot; applied
                </span>
              </div>
              <Button variant="ghost" size="icon" onClick={handleRemove} className="h-6 w-6">
                <X className="h-3 w-3" />
              </Button>
            </div>
            {discountAmount > 0 && (
              <p className="mt-2 text-sm text-green-600">
                Discount: -&#8369;{discountAmount.toLocaleString()}
              </p>
            )}
          </div>
        ) : (
          <div className="mt-4">
            <div className="flex gap-2">
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="Enter promo code"
                className="uppercase"
              />
              <Button
                onClick={handleApply}
                disabled={!code.trim() || (validation !== undefined && !validation?.valid)}
              >
                Apply
              </Button>
            </div>
            {validation && !validation.valid && code.trim().length >= 3 && (
              <p className="mt-2 text-xs text-destructive">{validation.error}</p>
            )}
            {validation && validation.valid && (
              <p className="mt-2 text-xs text-green-600">
                {validation.description} -- click Apply to use
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
