"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/pricing";
import { Calendar, MapPin, ChevronRight } from "lucide-react";

interface BookingItem {
  rentalItemId: string;
  name: string;
  quantity: number;
  pricePerDayAtBooking: number;
}

interface BookingCardProps {
  id: string;
  bookingType: string;
  bookingStatus: string;
  packageName?: string | null;
  items: BookingItem[];
  includesVenue: boolean;
  startDate: number;
  endDate: number;
  numberOfDays: number;
  deliveryAddress: string;
  totalAmount: number;
  createdAt: number;
}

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

export function BookingCard({
  id,
  bookingType,
  bookingStatus,
  packageName,
  items,
  includesVenue,
  startDate,
  endDate,
  numberOfDays,
  deliveryAddress,
  totalAmount,
  createdAt,
}: BookingCardProps) {
  const startDateObj = new Date(startDate);
  const endDateObj = new Date(endDate);

  const itemSummary = () => {
    const parts: string[] = [];
    if (includesVenue) parts.push("Venue");
    if (packageName) parts.push(packageName);
    for (const item of items) {
      parts.push(`${item.name} x${item.quantity}`);
    }
    return parts.join(", ");
  };

  return (
    <Link href={`/bookings/${id}`}>
      <Card className="elevated elevated-hover rounded-2xl cursor-pointer transition-all duration-300">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex items-center gap-2">
                <Badge
                  variant="outline"
                  className="capitalize"
                >
                  {bookingType}
                </Badge>
                <Badge
                  className={`rounded-full ${statusColors[bookingStatus] ?? ""}`}
                  variant="secondary"
                >
                  {statusLabels[bookingStatus] ?? bookingStatus}
                </Badge>
              </div>

              <p className="mb-2 truncate text-sm font-medium">
                {itemSummary()}
              </p>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>
                    {startDateObj.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                    {startDate !== endDate && (
                      <>
                        {" - "}
                        {endDateObj.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </>
                    )}
                    {" "}({numberOfDays} day{numberOfDays !== 1 ? "s" : ""})
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  <span className="truncate">{deliveryAddress}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right">
                <p className="font-bold text-primary">
                  {formatPrice(totalAmount)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {new Date(createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
