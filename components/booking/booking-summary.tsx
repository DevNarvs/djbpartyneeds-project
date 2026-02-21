"use client";

import { useBooking } from "@/hooks/use-booking";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { calculatePricing, formatPrice } from "@/lib/pricing";

export function BookingSummary() {
  const { cart } = useBooking();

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

  const hasItems =
    cart.items.length > 0 ||
    cart.includesVenue ||
    cart.decorations.length > 0 ||
    cart.packageId;

  return (
    <Card className="sticky top-24 elevated glass border-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {/* Booking type */}
        {cart.bookingType && (
          <div className="flex justify-between text-muted-foreground">
            <span>Type</span>
            <span className="capitalize">{cart.bookingType}</span>
          </div>
        )}

        {/* Package */}
        {cart.packageName && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Package</span>
            <span className="text-right font-medium">{cart.packageName}</span>
          </div>
        )}

        {/* Venue */}
        {cart.includesVenue && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Venue</span>
            <span>{formatPrice(pricing.venueSubtotal)}</span>
          </div>
        )}

        {/* Items */}
        {cart.items.length > 0 && (
          <div>
            <p className="mb-1 text-muted-foreground">
              {cart.bookingType === "package" ? "Extra Items" : "Items"}
            </p>
            {cart.items.map((item) => (
              <div
                key={item.rentalItemId}
                className="flex justify-between pl-2 text-xs"
              >
                <span>
                  {item.name} x{item.quantity}
                </span>
                <span>
                  {formatPrice(
                    item.pricePerDay * item.quantity * cart.numberOfDays
                  )}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Decorations */}
        {cart.decorations.length > 0 && (
          <div>
            <p className="mb-1 text-muted-foreground">Decorations</p>
            {cart.decorations.map((dec) => (
              <div
                key={dec.decorationId}
                className="flex justify-between pl-2 text-xs"
              >
                <span>{dec.name}</span>
                <span>{formatPrice(dec.price)}</span>
              </div>
            ))}
          </div>
        )}

        {/* Dates */}
        {cart.startDate && (
          <div className="flex justify-between text-muted-foreground">
            <span>Duration</span>
            <span>
              {cart.numberOfDays} day{cart.numberOfDays !== 1 ? "s" : ""}
            </span>
          </div>
        )}

        {hasItems && (
          <>
            <Separator className="border-border/50" />

            {/* Package subtotal */}
            {pricing.packageSubtotal > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Package</span>
                <span>{formatPrice(pricing.packageSubtotal)}</span>
              </div>
            )}

            {/* Items subtotal */}
            {pricing.itemsSubtotal > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {cart.bookingType === "package" ? "Extra Items" : "Items"}
                </span>
                <span>{formatPrice(pricing.itemsSubtotal)}</span>
              </div>
            )}

            {/* Decorations subtotal */}
            {pricing.decorationsSubtotal > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Decorations</span>
                <span>{formatPrice(pricing.decorationsSubtotal)}</span>
              </div>
            )}

            {/* Delivery fee */}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span>{formatPrice(pricing.deliveryFee)}</span>
            </div>

            {/* Discount */}
            {pricing.discountAmount > 0 && (
              <div className="flex justify-between text-green-600 font-medium">
                <span>Discount</span>
                <span>-{formatPrice(pricing.discountAmount)}</span>
              </div>
            )}

            <Separator className="border-border/50" />

            {/* Total */}
            <div className="flex justify-between text-lg font-bold">
              <span className="font-serif">Total</span>
              <span className="font-serif text-primary">
                {formatPrice(pricing.totalAmount)}
              </span>
            </div>
          </>
        )}

        {!hasItems && (
          <p className="py-4 text-center text-xs text-muted-foreground">
            Add items to see pricing
          </p>
        )}
      </CardContent>
    </Card>
  );
}
