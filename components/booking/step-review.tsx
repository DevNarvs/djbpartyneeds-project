"use client";

import { useBooking } from "@/hooks/use-booking";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { calculatePricing, formatPrice, getDeliveryTime, getPickupTime } from "@/lib/pricing";

export function StepReview() {
  const { cart, nextStep, prevStep } = useBooking();

  const pricing = calculatePricing({
    bookingType: cart.bookingType ?? "equipment",
    items: cart.items.map((i) => ({
      rentalItemId: i.rentalItemId,
      quantity: i.quantity,
      pricePerDay: i.pricePerDay,
    })),
    numberOfDays: cart.numberOfDays,
    includesVenue: cart.includesVenue,
    venuePricePerDay: cart.venuePricePerDay ?? undefined,
    decorations: cart.decorations.map((d) => ({
      decorationId: d.decorationId,
      price: d.price,
    })),
    deliveryFee: cart.deliveryFee,
    packagePrice: cart.packagePrice ?? undefined,
    discountAmount: cart.discountAmount,
  });

  const bookingTypeLabel =
    cart.bookingType === "equipment"
      ? "Equipment Rental"
      : cart.bookingType === "venue"
        ? "Venue Booking"
        : "Package Booking";

  return (
    <div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight">Review Your Booking</h2>
      <p className="mb-6 text-muted-foreground">
        Please review all details before proceeding to payment.
      </p>

      <div className="space-y-4">
        {/* Booking Type */}
        <Card className="elevated rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Booking Type</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge>{bookingTypeLabel}</Badge>
            {cart.packageName && (
              <p className="mt-1 text-sm text-muted-foreground">
                Package: {cart.packageName}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Items */}
        {(cart.items.length > 0 || cart.includesVenue) && (
          <Card className="elevated rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {cart.includesVenue && (
                <div className="flex justify-between text-sm">
                  <span>
                    Venue (includes 1 karaoke) x {cart.numberOfDays} day
                    {cart.numberOfDays !== 1 ? "s" : ""}
                  </span>
                  <span className="font-medium">
                    {formatPrice(
                      (cart.venuePricePerDay ?? 0) * cart.numberOfDays
                    )}
                  </span>
                </div>
              )}
              {cart.items.map((item) => (
                <div
                  key={item.rentalItemId}
                  className="flex justify-between text-sm"
                >
                  <span>
                    {item.name} x{item.quantity} x {cart.numberOfDays} day
                    {cart.numberOfDays !== 1 ? "s" : ""}
                  </span>
                  <span className="font-medium">
                    {formatPrice(
                      item.pricePerDay * item.quantity * cart.numberOfDays
                    )}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Decorations */}
        {cart.decorations.length > 0 && (
          <Card className="elevated rounded-2xl">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Decorations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {cart.decorations.map((dec) => (
                <div
                  key={dec.decorationId}
                  className="flex justify-between text-sm"
                >
                  <span>{dec.name}</span>
                  <span className="font-medium">{formatPrice(dec.price)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Dates & Delivery */}
        <Card className="elevated rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Schedule & Delivery</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {cart.startDate && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span>
                  {getDeliveryTime(cart.startDate).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}{" "}
                  at 8:00 AM
                </span>
              </div>
            )}
            {cart.endDate && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pickup</span>
                <span>
                  {getPickupTime(cart.endDate).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}{" "}
                  at 8:00 AM
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration</span>
              <span>
                {cart.numberOfDays} day{cart.numberOfDays !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Address</span>
              <span className="text-right">{cart.deliveryAddress}</span>
            </div>
            {cart.deliveryNotes && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Notes</span>
                <span className="text-right">{cart.deliveryNotes}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pricing Summary */}
        <Card className="elevated rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Pricing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {pricing.packageSubtotal > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Package</span>
                <span>{formatPrice(pricing.packageSubtotal)}</span>
              </div>
            )}
            {pricing.itemsSubtotal > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {cart.bookingType === "package" ? "Extra Items" : "Items"}
                </span>
                <span>{formatPrice(pricing.itemsSubtotal)}</span>
              </div>
            )}
            {pricing.venueSubtotal > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Venue</span>
                <span>{formatPrice(pricing.venueSubtotal)}</span>
              </div>
            )}
            {pricing.decorationsSubtotal > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Decorations</span>
                <span>{formatPrice(pricing.decorationsSubtotal)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery Fee</span>
              <span>{formatPrice(pricing.deliveryFee)}</span>
            </div>
            {pricing.discountAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount ({cart.promoCode})</span>
                <span>-{formatPrice(pricing.discountAmount)}</span>
              </div>
            )}
            <Separator className="border-border/50" />
            <div className="flex justify-between text-2xl font-bold">
              <span className="font-serif">Total</span>
              <span className="font-serif text-primary">
                {formatPrice(pricing.totalAmount)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={nextStep}>Proceed to Payment</Button>
      </div>
    </div>
  );
}
