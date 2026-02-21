"use client";

import { Badge } from "@/components/ui/badge";
import type { BookingType, BookingStatus } from "@/types";

interface CalendarEventProps {
  bookingType: BookingType;
  bookingStatus: BookingStatus;
  clientName: string;
  includesVenue: boolean;
  compact?: boolean;
}

const typeColors: Record<BookingType, { bg: string; text: string; border: string }> = {
  equipment: {
    bg: "bg-blue-100",
    text: "text-blue-700",
    border: "border-blue-200",
  },
  venue: {
    bg: "bg-indigo-100",
    text: "text-indigo-700",
    border: "border-indigo-200",
  },
  package: {
    bg: "bg-green-100",
    text: "text-green-700",
    border: "border-green-200",
  },
};

export function CalendarEvent({
  bookingType,
  bookingStatus,
  clientName,
  compact = false,
}: CalendarEventProps) {
  const colors = typeColors[bookingType];

  let extraClasses = "";
  if (bookingStatus === "cancelled") {
    extraClasses = "opacity-40 line-through";
  } else if (bookingStatus === "pending") {
    extraClasses = "border-dashed";
  }

  if (compact) {
    return (
      <div
        className={`h-1.5 w-full rounded-full ${colors.bg} ${
          bookingStatus === "cancelled" ? "opacity-40" : ""
        } ${bookingStatus === "pending" ? "opacity-70" : ""}`}
        title={`${clientName} - ${bookingType} (${bookingStatus})`}
      />
    );
  }

  return (
    <div
      className={`rounded border px-2 py-1 text-xs ${colors.bg} ${colors.text} ${colors.border} ${extraClasses}`}
    >
      <span className="truncate block">{clientName}</span>
    </div>
  );
}

export function CalendarEventLegend() {
  return (
    <div className="flex flex-wrap gap-3 text-xs">
      <div className="flex items-center gap-1.5">
        <div className="h-3 w-3 rounded border border-blue-200 bg-blue-100" />
        <span className="text-muted-foreground">Equipment</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="h-3 w-3 rounded border border-indigo-200 bg-indigo-100" />
        <span className="text-muted-foreground">Venue</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="h-3 w-3 rounded border border-green-200 bg-green-100" />
        <span className="text-muted-foreground">Package</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="h-3 w-3 rounded border-2 border-dashed border-muted-foreground/40 bg-muted/30" />
        <span className="text-muted-foreground">Pending</span>
      </div>
      <div className="flex items-center gap-1.5">
        <div className="h-3 w-3 rounded border border-muted-foreground/20 bg-muted/20 opacity-40" />
        <span className="text-muted-foreground">Cancelled</span>
      </div>
    </div>
  );
}
