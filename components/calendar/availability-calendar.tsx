"use client";

import { useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  format,
  isSameMonth,
  isSameDay,
  isBefore,
  startOfDay,
} from "date-fns";

interface AvailabilityCalendarProps {
  /** "venue" shows booked/available for venue, "item" shows stock-based colors */
  mode: "venue" | "item";
  /** Called when a date is selected */
  onDateSelect?: (date: Date) => void;
  /** Currently selected date */
  selectedDate?: Date | null;
}

export function AvailabilityCalendar({
  mode,
  onDateSelect,
  selectedDate,
}: AvailabilityCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = startOfDay(new Date());

  // Get the date range for the current month view (including overflow from adjacent months)
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  // Query venue availability for this month
  const venueAvailability = useQuery(
    api.availability.getVenueAvailability,
    mode === "venue"
      ? {
          startDate: calendarStart.getTime(),
          endDate: calendarEnd.getTime(),
        }
      : "skip"
  );

  // Query item availability for this month
  const itemAvailability = useQuery(
    api.availability.getAvailability,
    mode === "item"
      ? {
          startDate: calendarStart.getTime(),
          endDate: calendarEnd.getTime(),
        }
      : "skip"
  );

  // Build set of booked venue dates for fast lookup
  const venueBookedSet = useMemo(() => {
    if (!venueAvailability) return new Set<number>();
    return new Set(venueAvailability.bookedDates);
  }, [venueAvailability]);

  // For item mode, determine overall availability status
  // green = all items fully available, yellow = some items partially booked, red = at least one item fully booked
  const getItemAvailabilityStatus = (): "green" | "yellow" | "red" | "none" => {
    if (!itemAvailability) return "none";

    const hasFullyBooked = itemAvailability.some((item) => item.available === 0);
    const hasPartiallyBooked = itemAvailability.some(
      (item) => item.booked > 0 && item.available > 0
    );

    if (hasFullyBooked) return "red";
    if (hasPartiallyBooked) return "yellow";
    return "green";
  };

  const getVenueDateStatus = (date: Date): "available" | "booked" => {
    const dateTs = startOfDay(date).getTime();
    return venueBookedSet.has(dateTs) ? "booked" : "available";
  };

  // Generate calendar days
  const calendarDays: Date[] = [];
  let day = calendarStart;
  while (day <= calendarEnd) {
    calendarDays.push(day);
    day = addDays(day, 1);
  }

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getDayClasses = (date: Date): string => {
    const isPast = isBefore(date, today);
    const isCurrentMonth = isSameMonth(date, currentMonth);
    const isSelected = selectedDate ? isSameDay(date, selectedDate) : false;
    const isToday = isSameDay(date, today);

    let base = "relative flex h-10 w-10 items-center justify-center rounded-md text-sm transition-colors";

    if (!isCurrentMonth) {
      base += " text-muted-foreground/40";
    } else if (isPast) {
      base += " text-muted-foreground/50 cursor-not-allowed";
    } else {
      base += " cursor-pointer hover:bg-accent";
    }

    if (isSelected) {
      base += " ring-2 ring-primary ring-offset-1 ring-offset-background";
    }

    if (isToday) {
      base += " font-bold";
    }

    // Color coding based on mode
    if (isCurrentMonth && !isPast) {
      if (mode === "venue") {
        const status = getVenueDateStatus(date);
        if (status === "booked") {
          base += " bg-red-100 text-red-800";
        } else {
          base += " bg-green-100 text-green-800";
        }
      }
      // For item mode, we use a single range-level color (not per-day)
      // since the query returns availability for the whole range
    }

    return base;
  };

  const handleDateClick = (date: Date) => {
    if (isBefore(date, today) || !isSameMonth(date, currentMonth)) return;
    onDateSelect?.(date);
  };

  const itemStatus = mode === "item" ? getItemAvailabilityStatus() : "none";

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <CalendarDays className="h-5 w-5" />
          Availability
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Month navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium">
            {format(currentMonth, "MMMM yyyy")}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-1">
          {weekDays.map((d) => (
            <div
              key={d}
              className="flex h-8 items-center justify-center text-xs font-medium text-muted-foreground"
            >
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((date, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleDateClick(date)}
              className={getDayClasses(date)}
              disabled={isBefore(date, today) || !isSameMonth(date, currentMonth)}
            >
              {format(date, "d")}
            </button>
          ))}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 pt-2 text-xs">
          {mode === "venue" ? (
            <>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded-full bg-green-500" />
                <span className="text-muted-foreground">Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-500" />
                <span className="text-muted-foreground">Booked</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded-full bg-green-500" />
                <span className="text-muted-foreground">Available</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded-full bg-yellow-500" />
                <span className="text-muted-foreground">Limited</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-3 w-3 rounded-full bg-red-500" />
                <span className="text-muted-foreground">Unavailable</span>
              </div>
            </>
          )}
        </div>

        {/* Item mode: show current range status */}
        {mode === "item" && itemStatus !== "none" && (
          <div className="pt-1">
            {itemStatus === "green" && (
              <Badge variant="outline" className="border-green-500/30 bg-green-50 text-green-700">
                All items available this month
              </Badge>
            )}
            {itemStatus === "yellow" && (
              <Badge variant="outline" className="border-yellow-500/30 bg-yellow-50 text-yellow-700">
                Some items have limited stock this month
              </Badge>
            )}
            {itemStatus === "red" && (
              <Badge variant="outline" className="border-red-500/30 bg-red-50 text-red-700">
                Some items fully booked this month
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
