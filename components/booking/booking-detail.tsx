"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, getDeliveryTime, getPickupTime } from "@/lib/pricing";
import { paymentMethodLabels } from "@/lib/payment";
import { DeliveryStatusBadge } from "@/components/admin/delivery-status-badge";
import { PaymentProofUpload } from "@/components/booking/payment-proof-upload";
import { toast } from "sonner";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Id } from "@/convex/_generated/dataModel";
import type { DeliveryStatus } from "@/types";

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  confirmed: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  in_progress: "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200",
  completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  cancelled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const paymentLabels: Record<string, string> = {
  qrph: "QRPH",
  instapay: "InstaPay",
  pay_later: "Pay Later (Cash)",
};

const deliveryLabels: Record<string, string> = {
  pending: "Pending",
  dispatched: "Dispatched",
  delivered: "Delivered",
  picked_up: "Picked Up",
};

export function BookingDetail({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { sessionToken } = useAuth();
  const booking = useQuery(api.bookings.getBooking, {
    id: bookingId as Id<"bookings">,
  });
  const cancelBooking = useMutation(api.bookings.cancelBooking);
  const [isCancelling, setIsCancelling] = useState(false);

  if (booking === undefined) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (booking === null) {
    return (
      <div className="py-12 text-center">
        <h2 className="text-xl font-bold">Booking Not Found</h2>
        <p className="mt-2 text-muted-foreground">
          This booking does not exist or you do not have access to it.
        </p>
        <Button className="mt-4" onClick={() => router.push("/bookings")}>
          Back to Bookings
        </Button>
      </div>
    );
  }

  const startDate = new Date(booking.startDate);
  const endDate = new Date(booking.endDate);
  const deliveryTime = getDeliveryTime(startDate);
  const pickupTime = getPickupTime(endDate);
  const canCancel = ["pending", "confirmed"].includes(booking.bookingStatus);
  const showProofUpload =
    (booking.paymentMethod === "qrph" || booking.paymentMethod === "instapay") &&
    booking.paymentStatus !== "paid" &&
    booking.bookingStatus !== "cancelled";

  const handleCancel = async () => {
    if (!sessionToken) return;
    setIsCancelling(true);
    try {
      await cancelBooking({
        sessionToken,
        bookingId: bookingId as Id<"bookings">,
      });
      toast.success("Booking cancelled successfully");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to cancel booking";
      toast.error(message);
    } finally {
      setIsCancelling(false);
    }
  };

  const bookingTypeLabel =
    booking.bookingType === "equipment"
      ? "Equipment Rental"
      : booking.bookingType === "venue"
        ? "Venue Booking"
        : "Package Booking";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Booking Details</h1>
          <p className="text-sm text-muted-foreground">
            Created on{" "}
            {new Date(booking.createdAt).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={`rounded-full ${statusColors[booking.bookingStatus] ?? ""}`} variant="secondary">
            {statusLabels[booking.bookingStatus] ?? booking.bookingStatus}
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Booking Info */}
        <Card className="elevated rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Booking Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Type</span>
              <Badge variant="outline">{bookingTypeLabel}</Badge>
            </div>
            {booking.packageName && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Package</span>
                <span className="font-medium">{booking.packageName}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment Method</span>
              <span>{paymentLabels[booking.paymentMethod] ?? booking.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment Status</span>
              <Badge variant="outline" className="capitalize">
                {booking.paymentStatus}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery Status</span>
              <DeliveryStatusBadge status={booking.deliveryStatus as DeliveryStatus} />
            </div>
          </CardContent>
        </Card>

        {/* Schedule */}
        <Card className="elevated rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Schedule & Delivery</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery</span>
              <span>
                {deliveryTime.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}{" "}
                at 8:00 AM
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Pickup</span>
              <span>
                {pickupTime.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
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
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">Address</span>
              <span className="text-right">{booking.deliveryAddress}</span>
            </div>
            {booking.deliveryNotes && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Notes</span>
                <span className="text-right">{booking.deliveryNotes}</span>
              </div>
            )}
            {booking.specialRequests && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Special Requests</span>
                <span className="text-right">{booking.specialRequests}</span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Items */}
      <Card className="elevated rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {booking.includesVenue && (
            <div className="flex justify-between">
              <span>
                Venue (includes 1 karaoke) x {booking.numberOfDays} day
                {booking.numberOfDays !== 1 ? "s" : ""}
              </span>
              <span className="font-medium">
                {formatPrice(
                  (booking.venuePricePerDayAtBooking ?? 0) * booking.numberOfDays
                )}
              </span>
            </div>
          )}
          {booking.items.map((item) => (
            <div key={item.rentalItemId} className="flex justify-between">
              <span>
                {item.name} x{item.quantity} x {booking.numberOfDays} day
                {booking.numberOfDays !== 1 ? "s" : ""}
              </span>
              <span className="font-medium">
                {formatPrice(
                  item.pricePerDayAtBooking * item.quantity * booking.numberOfDays
                )}
              </span>
            </div>
          ))}
          {booking.decorations.length > 0 && (
            <>
              <Separator />
              <p className="font-medium">Decorations</p>
              {booking.decorations.map((dec) => (
                <div key={dec.decorationId} className="flex justify-between">
                  <span>{dec.name}</span>
                  <span className="font-medium">
                    {formatPrice(dec.priceAtBooking)}
                  </span>
                </div>
              ))}
            </>
          )}
        </CardContent>
      </Card>

      {/* Pricing */}
      <Card className="elevated rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Pricing</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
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
                Discount{booking.promoCode ? ` (${booking.promoCode})` : ""}
              </span>
              <span>-{formatPrice(booking.discountAmount)}</span>
            </div>
          )}
          <Separator />
          <div className="flex justify-between text-2xl font-bold">
            <span className="font-serif">Total</span>
            <span className="font-serif text-primary">
              {formatPrice(booking.totalAmount)}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Payment Proof Upload (for QRPH/InstaPay) */}
      {showProofUpload && (
        <PaymentProofUpload bookingId={bookingId} />
      )}

      {/* Actions */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={() => router.push("/bookings")}>
          Back to Bookings
        </Button>
        <div className="flex gap-2">
          {canCancel && (
            <Button
              variant="destructive"
              onClick={handleCancel}
              disabled={isCancelling}
            >
              {isCancelling ? "Cancelling..." : "Cancel Booking"}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
