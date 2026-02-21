"use client";

import { useBooking } from "@/hooks/use-booking";
import { Button } from "@/components/ui/button";
import { PromoCodeInput } from "./promo-code-input";
import type { BookingType } from "@/types";

export function StepPromo() {
  const { cart, setPromoCode, setDiscountAmount, nextStep, prevStep } =
    useBooking();

  // Calculate the current subtotal for validation
  const itemsTotal = cart.items.reduce(
    (sum, item) => sum + item.pricePerDay * item.quantity * cart.numberOfDays,
    0
  );
  const venueTotal = cart.includesVenue && cart.venuePricePerDay
    ? cart.venuePricePerDay * cart.numberOfDays
    : 0;
  const packageTotal = cart.packagePrice
    ? cart.packagePrice * cart.numberOfDays
    : 0;
  const decorationsTotal = cart.decorations.reduce(
    (sum, dec) => sum + dec.price,
    0
  );
  const orderAmount = itemsTotal + venueTotal + packageTotal + decorationsTotal;

  const handleApply = (code: string, discountAmount: number) => {
    setPromoCode(code);
    setDiscountAmount(discountAmount);
  };

  const handleRemove = () => {
    setPromoCode("");
    setDiscountAmount(0);
  };

  return (
    <div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight">Promo Code (Optional)</h2>
      <p className="mb-6 text-muted-foreground">
        Have a discount code? Enter it below to apply your discount.
      </p>

      <div className="max-w-md">
        <PromoCodeInput
          currentCode={cart.promoCode}
          bookingType={(cart.bookingType ?? "equipment") as BookingType}
          orderAmount={orderAmount}
          discountAmount={cart.discountAmount}
          onApply={handleApply}
          onRemove={handleRemove}
        />
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={nextStep}>
          {cart.promoCode ? "Continue" : "Skip"}
        </Button>
      </div>
    </div>
  );
}
