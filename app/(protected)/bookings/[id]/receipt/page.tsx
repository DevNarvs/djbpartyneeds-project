"use client";

import { use } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, getDeliveryTime, getPickupTime } from "@/lib/pricing";
import { useRouter } from "next/navigation";
import { Printer } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

export default function ReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const booking = useQuery(api.bookings.getBooking, {
    id: id as Id<"bookings">,
  });

  if (booking === undefined) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="mx-auto h-96 max-w-lg" />
      </div>
    );
  }

  if (booking === null) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h2 className="text-xl font-bold">Booking Not Found</h2>
        <Button className="mt-4" onClick={() => router.push("/bookings")}>
          Back to Bookings
        </Button>
      </div>
    );
  }

  const deliveryTime = getDeliveryTime(new Date(booking.startDate));
  const pickupTime = getPickupTime(new Date(booking.endDate));

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mx-auto max-w-lg">
        <div className="mb-4 flex items-center justify-between print:hidden">
          <Button variant="outline" onClick={() => router.back()}>
            Back
          </Button>
          <Button onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print Receipt
          </Button>
        </div>

        <Card className="elevated rounded-2xl border-border">
          <CardContent className="space-y-6 p-8">
            {/* Header */}
            <div className="text-center">
              <h1 className="text-2xl font-bold">DJB Party Needs</h1>
              <p className="text-sm text-muted-foreground">Booking Receipt</p>
            </div>

            <Separator />

            {/* Client Info */}
            <div className="text-sm">
              <p className="font-medium">{booking.clientName}</p>
              <p className="text-muted-foreground">{booking.clientEmail}</p>
              {booking.clientPhone && (
                <p className="text-muted-foreground">{booking.clientPhone}</p>
              )}
            </div>

            {/* Booking Details */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Booking Type</span>
                <span className="capitalize">{booking.bookingType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span className="capitalize">{booking.bookingStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span>
                  {deliveryTime.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}{" "}
                  at 8:00 AM
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pickup</span>
                <span>
                  {pickupTime.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}{" "}
                  at 8:00 AM
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duration</span>
                <span>
                  {booking.numberOfDays} day
                  {booking.numberOfDays !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Address</span>
                <span className="text-right">{booking.deliveryAddress}</span>
              </div>
            </div>

            <Separator />

            {/* Items */}
            <div className="space-y-2 text-sm">
              <p className="font-medium">Items</p>
              {booking.includesVenue && (
                <div className="flex justify-between">
                  <span>Venue (incl. 1 karaoke) x {booking.numberOfDays}d</span>
                  <span>
                    {formatPrice(
                      (booking.venuePricePerDayAtBooking ?? 0) *
                        booking.numberOfDays
                    )}
                  </span>
                </div>
              )}
              {booking.items.map((item) => (
                <div key={item.rentalItemId} className="flex justify-between">
                  <span>
                    {item.name} x{item.quantity} x {booking.numberOfDays}d
                  </span>
                  <span>
                    {formatPrice(
                      item.pricePerDayAtBooking *
                        item.quantity *
                        booking.numberOfDays
                    )}
                  </span>
                </div>
              ))}
              {booking.decorations.map((dec) => (
                <div key={dec.decorationId} className="flex justify-between">
                  <span>{dec.name}</span>
                  <span>{formatPrice(dec.priceAtBooking)}</span>
                </div>
              ))}
            </div>

            <Separator />

            {/* Totals */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(booking.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery Fee</span>
                <span>{formatPrice(booking.deliveryFee)}</span>
              </div>
              {booking.discountAmount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>
                    Discount
                    {booking.promoCode ? ` (${booking.promoCode})` : ""}
                  </span>
                  <span>-{formatPrice(booking.discountAmount)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-2xl font-bold">
                <span className="font-serif">Total</span>
                <span className="font-serif text-primary">{formatPrice(booking.totalAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Method</span>
                <span className="capitalize">
                  {booking.paymentMethod === "pay_later"
                    ? "Cash on Delivery"
                    : booking.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Payment Status</span>
                <span className="capitalize">{booking.paymentStatus}</span>
              </div>
            </div>

            <Separator />

            {/* Footer */}
            <div className="text-center text-xs text-muted-foreground">
              <p>
                Created on{" "}
                {new Date(booking.createdAt).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
              <p className="mt-1">Thank you for choosing DJB Party Needs!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
