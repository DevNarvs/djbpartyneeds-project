"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DeliveryStatusBadge } from "@/components/admin/delivery-status-badge";
import { formatPrice } from "@/lib/pricing";
import { Truck, MapPin, Phone, Clock } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import type { Id } from "@/convex/_generated/dataModel";
import type { DeliveryStatus } from "@/types";

interface DeliveryBooking {
  _id: Id<"bookings">;
  bookingType: string;
  deliveryStatus: DeliveryStatus;
  bookingStatus: string;
  deliveryAddress: string;
  deliveryNotes?: string;
  startDate: number;
  endDate: number;
  numberOfDays: number;
  pickupDate: number;
  totalAmount: number;
  includesVenue: boolean;
  items: Array<{ name: string; quantity: number }>;
  clientName: string;
  clientPhone: string;
}

interface DeliveryScheduleProps {
  bookings: DeliveryBooking[];
  type: "delivery" | "pickup";
}

const nextStatusMap: Record<DeliveryStatus, DeliveryStatus | null> = {
  pending: "dispatched",
  dispatched: "delivered",
  delivered: "picked_up",
  picked_up: null,
};

const nextStatusLabel: Record<DeliveryStatus, string> = {
  pending: "Mark Dispatched",
  dispatched: "Mark Delivered",
  delivered: "Mark Picked Up",
  picked_up: "",
};

export function DeliverySchedule({ bookings, type }: DeliveryScheduleProps) {
  const { sessionToken } = useAuth();
  const updateDeliveryStatus = useMutation(api.bookings.updateDeliveryStatus);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusUpdate = async (
    bookingId: Id<"bookings">,
    newStatus: DeliveryStatus
  ) => {
    if (!sessionToken) return;
    setUpdatingId(bookingId);
    try {
      await updateDeliveryStatus({
        sessionToken,
        bookingId,
        deliveryStatus: newStatus,
      });
      toast.success(`Delivery status updated to ${newStatus.replace("_", " ")}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const title = type === "delivery" ? "Today's Deliveries" : "Today's Pickups";
  const emptyMessage =
    type === "delivery"
      ? "No deliveries scheduled for today"
      : "No pickups scheduled for today";
  const icon = type === "delivery" ? <Truck className="h-5 w-5" /> : <Truck className="h-5 w-5 rotate-180" />;

  return (
    <Card className="elevated rounded-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 tracking-tight">
          {icon}
          {title}
          {bookings.length > 0 && (
            <Badge variant="secondary" className="ml-auto rounded-full">
              {bookings.length}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {bookings.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {emptyMessage}
          </p>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const nextStatus = nextStatusMap[booking.deliveryStatus];
              const isUpdating = updatingId === booking._id;

              return (
                <div
                  key={booking._id}
                  className="elevated elevated-hover rounded-2xl p-4 space-y-3"
                >
                  {/* Header row */}
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold tracking-tight">{booking.clientName}</p>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Phone className="h-3 w-3" />
                        {booking.clientPhone || "No phone"}
                      </div>
                    </div>
                    <DeliveryStatusBadge status={booking.deliveryStatus} />
                  </div>

                  {/* Address */}
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0 text-muted-foreground" />
                    <div>
                      <p>{booking.deliveryAddress}</p>
                      {booking.deliveryNotes && (
                        <p className="text-muted-foreground">
                          Note: {booking.deliveryNotes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Items summary */}
                  <div className="text-sm">
                    <p className="text-muted-foreground">
                      {booking.includesVenue && "Venue + "}
                      {booking.items
                        .map((item) => `${item.name} x${item.quantity}`)
                        .join(", ")}
                    </p>
                  </div>

                  {/* Schedule info */}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>
                        {type === "delivery" ? "Deliver" : "Pickup"} at 8:00 AM
                      </span>
                    </div>
                    <span>{booking.numberOfDays} day{booking.numberOfDays !== 1 ? "s" : ""}</span>
                    <Badge variant="outline" className="text-xs rounded-full">
                      {formatPrice(booking.totalAmount)}
                    </Badge>
                  </div>

                  {/* Action button */}
                  {nextStatus && (
                    <>
                      <Separator />
                      <Button
                        size="sm"
                        className="w-full btn-shimmer rounded-lg active:scale-[0.98] transition-transform"
                        onClick={() =>
                          handleStatusUpdate(booking._id, nextStatus)
                        }
                        disabled={isUpdating}
                      >
                        {isUpdating
                          ? "Updating..."
                          : nextStatusLabel[booking.deliveryStatus]}
                      </Button>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
