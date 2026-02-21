"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarEvent } from "@/components/admin/calendar-event";
import { DeliveryStatusBadge } from "@/components/admin/delivery-status-badge";
import { formatPrice } from "@/lib/pricing";
import { RENTAL_CATEGORY_LABELS } from "@/lib/constants";
import { CalendarDays, Package, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import type { BookingType, BookingStatus, DeliveryStatus, RentalCategory } from "@/types";

interface DateDetailPanelProps {
  date: Date;
  onClose: () => void;
}

export function DateDetailPanel({ date, onClose }: DateDetailPanelProps) {
  const dateDetail = useQuery(api.bookings.getDateDetail, {
    date: date.getTime(),
  });

  if (dateDetail === undefined) {
    return (
      <Card className="elevated rounded-2xl">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-48" />
            <Button variant="ghost" size="icon" className="rounded-lg" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="elevated rounded-2xl">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base tracking-tight">
            <CalendarDays className="h-5 w-5" />
            {format(date, "EEEE, MMMM d, yyyy")}
          </CardTitle>
          <Button variant="ghost" size="icon" className="rounded-lg" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Summary */}
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="rounded-full">
            {dateDetail.bookings.length} booking
            {dateDetail.bookings.length !== 1 ? "s" : ""}
          </Badge>
          {dateDetail.venueBooked && (
            <Badge variant="outline" className="rounded-full border-sky-200 bg-sky-50 text-sky-700">
              Venue Booked
            </Badge>
          )}
        </div>

        {/* Bookings */}
        {dateDetail.bookings.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No bookings on this date
          </p>
        ) : (
          <div className="space-y-3">
            {dateDetail.bookings.map((booking) => (
              <div
                key={booking._id}
                className="rounded-xl border p-3 space-y-2 hover:bg-muted/30 transition-colors duration-150"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CalendarEvent
                      bookingType={booking.bookingType as BookingType}
                      bookingStatus={booking.bookingStatus as BookingStatus}
                      clientName={booking.clientName}
                      includesVenue={booking.includesVenue}
                    />
                  </div>
                  <DeliveryStatusBadge
                    status={booking.deliveryStatus as DeliveryStatus}
                    size="sm"
                  />
                </div>
                <div className="text-xs text-muted-foreground">
                  {booking.includesVenue && "Venue + "}
                  {booking.items
                    .map(
                      (item: { name: string; quantity: number }) =>
                        `${item.name} x${item.quantity}`
                    )
                    .join(", ")}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {booking.numberOfDays} day
                    {booking.numberOfDays !== 1 ? "s" : ""}
                  </span>
                  <span className="font-medium">
                    {formatPrice(booking.totalAmount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <Separator />

        {/* Item Availability */}
        <div>
          <h3 className="mb-2 flex items-center gap-2 text-sm font-medium tracking-tight">
            <Package className="h-4 w-4" />
            Stock Availability
          </h3>
          <div className="space-y-1.5">
            {dateDetail.itemAvailability.map((item) => {
              let statusColor = "text-green-600";
              if (item.available === 0) {
                statusColor = "text-red-600";
              } else if (item.available < item.totalStock * 0.5) {
                statusColor = "text-yellow-600";
              }

              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-muted-foreground">
                    {item.name}{" "}
                    <span className="text-muted-foreground/60">
                      ({RENTAL_CATEGORY_LABELS[item.category as RentalCategory]})
                    </span>
                  </span>
                  <span className={`font-medium ${statusColor}`}>
                    {item.available}/{item.totalStock}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
