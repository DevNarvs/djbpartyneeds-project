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
import { toast } from "sonner";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Id } from "@/convex/_generated/dataModel";
import type { BookingStatus } from "@/types";

const statusColors: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border border-blue-200",
  in_progress: "bg-sky-50 text-sky-700 border border-sky-200",
  completed: "bg-green-50 text-green-700 border border-green-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const STATUS_TRANSITIONS: Record<string, BookingStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["in_progress", "cancelled"],
  in_progress: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export function AdminBookingDetail({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const { sessionToken } = useAuth();
  const booking = useQuery(api.bookings.getBooking, {
    id: bookingId as Id<"bookings">,
  });
  const payment = useQuery(api.payments.getPaymentWithProof, {
    bookingId: bookingId as Id<"bookings">,
  });
  const updateStatus = useMutation(api.bookings.updateBookingStatus);
  const markAsPaid = useMutation(api.payments.markAsPaid);
  const verifyPayment = useMutation(api.payments.verifyPayment);
  const rejectPayment = useMutation(api.payments.rejectPayment);
  const [isUpdating, setIsUpdating] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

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
        <h2 className="text-xl font-bold tracking-tight">Booking Not Found</h2>
        <Button
          className="mt-4"
          onClick={() => router.push("/admin/bookings")}
        >
          Back to Bookings
        </Button>
      </div>
    );
  }

  const startDate = new Date(booking.startDate);
  const endDate = new Date(booking.endDate);
  const deliveryTime = getDeliveryTime(startDate);
  const pickupTime = getPickupTime(endDate);
  const allowedTransitions = STATUS_TRANSITIONS[booking.bookingStatus] ?? [];

  const handleStatusUpdate = async (newStatus: BookingStatus) => {
    if (!sessionToken) return;
    setIsUpdating(true);
    try {
      await updateStatus({
        sessionToken,
        bookingId: bookingId as Id<"bookings">,
        bookingStatus: newStatus,
      });
      toast.success(`Booking status updated to ${statusLabels[newStatus]}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update status";
      toast.error(message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleMarkAsPaid = async () => {
    if (!sessionToken) return;
    setIsUpdating(true);
    try {
      await markAsPaid({
        sessionToken,
        bookingId: bookingId as Id<"bookings">,
      });
      toast.success("Booking marked as paid");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to mark as paid";
      toast.error(message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!sessionToken) return;
    setIsUpdating(true);
    try {
      await verifyPayment({
        sessionToken,
        bookingId: bookingId as Id<"bookings">,
      });
      toast.success("Payment verified successfully");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to verify payment";
      toast.error(message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRejectPayment = async () => {
    if (!sessionToken || !rejectReason.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }
    setIsUpdating(true);
    try {
      await rejectPayment({
        sessionToken,
        bookingId: bookingId as Id<"bookings">,
        reason: rejectReason.trim(),
      });
      toast.success("Payment proof rejected");
      setRejectReason("");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to reject payment";
      toast.error(message);
    } finally {
      setIsUpdating(false);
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
          <h1 className="text-2xl font-bold tracking-tight">
            Booking: {booking.clientName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {booking.clientEmail} | {booking.clientPhone}
          </p>
          <p className="text-xs text-muted-foreground">
            Created{" "}
            {new Date(booking.createdAt).toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        <Badge
          className={`rounded-full text-xs font-medium px-2.5 py-1 ${statusColors[booking.bookingStatus] ?? ""}`}
          variant="secondary"
        >
          {statusLabels[booking.bookingStatus] ?? booking.bookingStatus}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Booking Info */}
        <Card className="elevated rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base tracking-tight">Booking Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Type</span>
              <Badge variant="outline" className="rounded-full">{bookingTypeLabel}</Badge>
            </div>
            {booking.packageName && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Package</span>
                <span className="font-medium">{booking.packageName}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment Method</span>
              <span>
                {paymentMethodLabels[booking.paymentMethod as keyof typeof paymentMethodLabels] ?? booking.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Payment Status</span>
              <Badge
                variant="outline"
                className={`rounded-full ${
                  booking.paymentStatus === "paid"
                    ? "border-green-500/50 text-green-600"
                    : ""
                }`}
              >
                {booking.paymentStatus}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Delivery Status</span>
              <Badge variant="outline" className="capitalize rounded-full">
                {booking.deliveryStatus.replace("_", " ")}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Schedule */}
        <Card className="elevated rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="text-base tracking-tight">Schedule & Delivery</CardTitle>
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
          <CardTitle className="text-base tracking-tight">Items</CardTitle>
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
                  (booking.venuePricePerDayAtBooking ?? 0) *
                    booking.numberOfDays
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
                  item.pricePerDayAtBooking *
                    item.quantity *
                    booking.numberOfDays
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
          <CardTitle className="text-base tracking-tight">Pricing</CardTitle>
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
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-primary">
              {formatPrice(booking.totalAmount)}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Admin Actions */}
      <Card className="elevated rounded-2xl">
        <CardHeader className="pb-3">
          <CardTitle className="text-base tracking-tight">Admin Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Status transitions */}
          {allowedTransitions.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium">Update Status</p>
              <div className="flex flex-wrap gap-2">
                {allowedTransitions.map((status) => (
                  <Button
                    key={status}
                    variant={status === "cancelled" ? "destructive" : "outline"}
                    size="sm"
                    className="rounded-lg active:scale-[0.98] transition-transform"
                    disabled={isUpdating}
                    onClick={() => handleStatusUpdate(status)}
                  >
                    {statusLabels[status]}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Payment Proof (for QRPH/InstaPay) */}
          {payment?.proofUrl && (
            <div>
              <p className="mb-2 text-sm font-medium">Payment Proof</p>
              <div className="overflow-hidden rounded-xl border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={payment.proofUrl}
                  alt="Payment proof"
                  className="max-h-80 w-full object-contain"
                />
              </div>
              {payment.status === "pending" && (
                <div className="mt-3 space-y-2">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="btn-shimmer rounded-lg active:scale-[0.98] transition-transform"
                      disabled={isUpdating}
                      onClick={handleVerifyPayment}
                    >
                      Verify Payment
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="rounded-lg active:scale-[0.98] transition-transform"
                      disabled={isUpdating || !rejectReason.trim()}
                      onClick={handleRejectPayment}
                    >
                      Reject
                    </Button>
                  </div>
                  <input
                    type="text"
                    placeholder="Rejection reason (required to reject)"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              )}
              {payment.status === "verified" && (
                <p className="mt-2 text-sm text-green-600 font-medium">
                  Payment verified
                  {payment.verifiedAt
                    ? ` on ${new Date(payment.verifiedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
                    : ""}
                </p>
              )}
              {payment.status === "rejected" && (
                <p className="mt-2 text-sm text-red-600 font-medium">
                  Rejected: {payment.rejectionReason}
                </p>
              )}
            </div>
          )}

          {/* Mark as paid (for pay_later or manual override) */}
          {booking.paymentStatus === "pending" && !payment?.proofUrl && (
            <div>
              <p className="mb-2 text-sm font-medium">Payment</p>
              <Button
                size="sm"
                className="btn-shimmer rounded-lg active:scale-[0.98] transition-transform"
                disabled={isUpdating}
                onClick={handleMarkAsPaid}
              >
                Mark as Paid
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          className="rounded-lg active:scale-[0.98] transition-transform"
          onClick={() => router.push("/admin/bookings")}
        >
          Back to Bookings
        </Button>
      </div>
    </div>
  );
}
