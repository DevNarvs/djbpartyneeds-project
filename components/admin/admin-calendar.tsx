"use client";

import { useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CalendarEvent, CalendarEventLegend } from "@/components/admin/calendar-event";
import { DateDetailPanel } from "@/components/admin/date-detail-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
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
  isToday,
} from "date-fns";
import type { BookingType, BookingStatus } from "@/types";

interface CalendarBooking {
  _id: string;
  bookingType: BookingType;
  bookingStatus: BookingStatus;
  includesVenue: boolean;
  startDate: number;
  endDate: number;
  numberOfDays: number;
  totalAmount: number;
  clientName: string;
  items: Array<{ name: string; quantity: number }>;
}

export function AdminCalendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  // Query bookings for the visible calendar range
  const bookings = useQuery(api.bookings.getAllBookingsForCalendar, {
    startDate: calendarStart.getTime(),
    endDate: calendarEnd.getTime(),
  });

  // Group bookings by date for rendering
  const bookingsByDate = useMemo(() => {
    if (!bookings) return new Map<string, CalendarBooking[]>();

    const map = new Map<string, CalendarBooking[]>();

    for (const booking of bookings) {
      // Walk each day the booking spans
      const bStart = new Date(booking.startDate);
      bStart.setHours(0, 0, 0, 0);
      const bEnd = new Date(booking.endDate);
      bEnd.setHours(0, 0, 0, 0);

      let current = new Date(bStart);
      while (current <= bEnd) {
        const key = format(current, "yyyy-MM-dd");
        const existing = map.get(key) || [];
        existing.push(booking as CalendarBooking);
        map.set(key, existing);
        current = addDays(current, 1);
      }
    }

    return map;
  }, [bookings]);

  // Generate calendar days
  const calendarDays: Date[] = [];
  let day = calendarStart;
  while (day <= calendarEnd) {
    calendarDays.push(day);
    day = addDays(day, 1);
  }

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const handleDateClick = (date: Date) => {
    if (selectedDate && isSameDay(date, selectedDate)) {
      setSelectedDate(null);
    } else {
      setSelectedDate(date);
    }
  };

  if (bookings === undefined) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Calendar */}
      <div className={selectedDate ? "lg:col-span-2" : "lg:col-span-3"}>
        <Card className="elevated rounded-2xl">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 tracking-tight">
                <CalendarDays className="h-5 w-5" />
                Booking Calendar
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="min-w-[140px] text-center text-sm font-medium">
                  {format(currentMonth, "MMMM yyyy")}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentMonth(new Date())}
                >
                  Today
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Week day headers */}
            <div className="grid grid-cols-7 border-b border-border/50">
              {weekDays.map((d) => (
                <div
                  key={d}
                  className="py-2 text-center text-xs font-medium text-muted-foreground"
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7">
              {calendarDays.map((date, i) => {
                const dateKey = format(date, "yyyy-MM-dd");
                const dayBookings = bookingsByDate.get(dateKey) || [];
                const inMonth = isSameMonth(date, currentMonth);
                const isSelected = selectedDate
                  ? isSameDay(date, selectedDate)
                  : false;
                const today = isToday(date);

                // Max events to show before "+N more"
                const maxVisible = 3;
                const visibleBookings = dayBookings.slice(0, maxVisible);
                const remaining = dayBookings.length - maxVisible;

                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleDateClick(date)}
                    className={`min-h-[100px] border-b border-r border-border/50 p-1 text-left transition-colors hover:bg-muted/30 rounded-lg ${
                      !inMonth ? "bg-muted/20" : ""
                    } ${isSelected ? "ring-2 ring-primary ring-inset" : ""}`}
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                          today
                            ? "bg-primary text-primary-foreground font-bold"
                            : !inMonth
                              ? "text-muted-foreground/40"
                              : "text-foreground"
                        }`}
                      >
                        {format(date, "d")}
                      </span>
                      {dayBookings.length > 0 && (
                        <span className="text-[10px] text-muted-foreground">
                          {dayBookings.length}
                        </span>
                      )}
                    </div>
                    <div className="space-y-0.5">
                      {visibleBookings.map((booking, j) => (
                        <CalendarEvent
                          key={`${booking._id}-${j}`}
                          bookingType={booking.bookingType}
                          bookingStatus={booking.bookingStatus}
                          clientName={booking.clientName}
                          includesVenue={booking.includesVenue}
                          compact={dayBookings.length > 2}
                        />
                      ))}
                      {remaining > 0 && (
                        <span className="block text-[10px] text-muted-foreground">
                          +{remaining} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-4">
              <CalendarEventLegend />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Date Detail Panel */}
      {selectedDate && (
        <div className="lg:col-span-1">
          <DateDetailPanel
            date={selectedDate}
            onClose={() => setSelectedDate(null)}
          />
        </div>
      )}
    </div>
  );
}
