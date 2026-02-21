"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, AlertTriangle, Info } from "lucide-react";
import { RENTAL_CATEGORY_LABELS } from "@/lib/constants";
import type { RentalCategory } from "@/types";

interface StockIndicatorProps {
  /** Start date timestamp for availability check */
  startDate: number;
  /** End date timestamp for availability check */
  endDate: number;
  /** Optional: only show a specific item by ID */
  itemId?: string;
}

export function StockIndicator({ startDate, endDate, itemId }: StockIndicatorProps) {
  const availability = useQuery(api.availability.getAvailability, {
    startDate,
    endDate,
  });

  if (availability === undefined) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Package className="h-5 w-5" />
            Stock Availability
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  const items = itemId
    ? availability.filter((item) => item._id === itemId)
    : availability;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Package className="h-5 w-5" />
          Stock Availability
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.length === 0 && (
          <p className="text-sm text-muted-foreground">No items to display</p>
        )}
        {items.map((item) => {
          const percentage =
            item.effectiveStock > 0
              ? (item.available / item.effectiveStock) * 100
              : 0;

          let statusColor: string;
          let statusBg: string;
          if (item.available === 0) {
            statusColor = "text-red-700";
            statusBg = "bg-red-50";
          } else if (percentage <= 50) {
            statusColor = "text-yellow-700";
            statusBg = "bg-yellow-50";
          } else {
            statusColor = "text-green-700";
            statusBg = "bg-green-50";
          }

          return (
            <div
              key={item._id}
              className="flex items-center justify-between rounded-md border border-border px-3 py-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{item.name}</span>
                <span className="text-xs text-muted-foreground">
                  {RENTAL_CATEGORY_LABELS[item.category as RentalCategory]}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="outline"
                  className={`${statusBg} ${statusColor} border-transparent`}
                >
                  {item.available} of {item.effectiveStock} available
                </Badge>
                {item.venueReserved && (
                  <span title="1 unit reserved for venue booking">
                    <Info className="h-3.5 w-3.5 text-muted-foreground" />
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {/* Show venue-karaoke notice if any items have venue reservation */}
        {items.some((item) => item.venueReserved) && (
          <div className="flex items-start gap-2 rounded-md bg-muted p-2 text-xs text-muted-foreground">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
            <span>
              The venue is booked during these dates. 1 karaoke unit is reserved
              for the venue booking.
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
