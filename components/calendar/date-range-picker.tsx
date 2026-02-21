"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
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
  isAfter,
  isWithinInterval,
  startOfDay,
  differenceInDays,
} from "date-fns";

interface DateRangePickerProps {
  /** Called when the date range changes */
  onRangeChange?: (range: { startDate: Date; endDate: Date; numberOfDays: number } | null) => void;
  /** Currently selected start date */
  startDate?: Date | null;
  /** Currently selected end date */
  endDate?: Date | null;
  /** Set of dates that are disabled (e.g. venue booked dates) */
  disabledDates?: Set<number>;
}

export function DateRangePicker({
  onRangeChange,
  startDate: externalStart,
  endDate: externalEnd,
  disabledDates,
}: DateRangePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [internalStart, setInternalStart] = useState<Date | null>(externalStart ?? null);
  const [internalEnd, setInternalEnd] = useState<Date | null>(externalEnd ?? null);

  const startDate = externalStart ?? internalStart;
  const endDate = externalEnd ?? internalEnd;

  const today = startOfDay(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const calendarDays: Date[] = [];
  let day = calendarStart;
  while (day <= calendarEnd) {
    calendarDays.push(day);
    day = addDays(day, 1);
  }

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const isDateDisabled = (date: Date): boolean => {
    if (!disabledDates) return false;
    return disabledDates.has(startOfDay(date).getTime());
  };

  const handleDateClick = (date: Date) => {
    if (isBefore(date, today) || !isSameMonth(date, currentMonth)) return;
    if (isDateDisabled(date)) return;

    if (!startDate || (startDate && endDate)) {
      // Start new selection
      setInternalStart(date);
      setInternalEnd(null);
      onRangeChange?.(null);
    } else {
      // Complete the range
      if (isBefore(date, startDate)) {
        // Clicked before start, reset
        setInternalStart(date);
        setInternalEnd(null);
        onRangeChange?.(null);
      } else {
        setInternalEnd(date);
        const numberOfDays = differenceInDays(date, startDate) + 1;
        onRangeChange?.({ startDate, endDate: date, numberOfDays });
      }
    }
  };

  const clearSelection = () => {
    setInternalStart(null);
    setInternalEnd(null);
    onRangeChange?.(null);
  };

  const getDayClasses = (date: Date): string => {
    const isPast = isBefore(date, today);
    const isCurrentMonth = isSameMonth(date, currentMonth);
    const disabled = isDateDisabled(date);
    const isStart = startDate ? isSameDay(date, startDate) : false;
    const isEnd = endDate ? isSameDay(date, endDate) : false;
    const isInRange =
      startDate && endDate
        ? isWithinInterval(date, { start: startDate, end: endDate })
        : false;
    const isToday = isSameDay(date, today);

    let base =
      "relative flex h-10 w-10 items-center justify-center text-sm transition-colors";

    if (!isCurrentMonth) {
      return base + " text-muted-foreground/40 rounded-md";
    }

    if (isPast || disabled) {
      return (
        base +
        " text-muted-foreground/50 cursor-not-allowed rounded-md" +
        (disabled ? " bg-red-50 line-through" : "")
      );
    }

    if (isStart && isEnd) {
      base += " bg-primary text-primary-foreground rounded-md cursor-pointer";
    } else if (isStart) {
      base += " bg-primary text-primary-foreground rounded-l-md cursor-pointer";
    } else if (isEnd) {
      base += " bg-primary text-primary-foreground rounded-r-md cursor-pointer";
    } else if (isInRange) {
      base += " bg-primary/10 cursor-pointer";
    } else {
      base += " rounded-md cursor-pointer hover:bg-accent";
    }

    if (isToday) {
      base += " font-bold";
    }

    return base;
  };

  const numberOfDays =
    startDate && endDate ? differenceInDays(endDate, startDate) + 1 : 0;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarDays className="h-5 w-5" />
            Select Dates
          </CardTitle>
          {startDate && (
            <Button variant="ghost" size="sm" onClick={clearSelection}>
              <X className="mr-1 h-3 w-3" />
              Clear
            </Button>
          )}
        </div>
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
        <div className="grid grid-cols-7 gap-0">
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
        <div className="grid grid-cols-7 gap-0">
          {calendarDays.map((date, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleDateClick(date)}
              className={getDayClasses(date)}
              disabled={
                isBefore(date, today) ||
                !isSameMonth(date, currentMonth) ||
                isDateDisabled(date)
              }
            >
              {format(date, "d")}
            </button>
          ))}
        </div>

        {/* Selection summary */}
        <div className="space-y-2 pt-2 text-sm">
          {startDate && !endDate && (
            <p className="text-muted-foreground">
              Start: <span className="font-medium text-foreground">{format(startDate, "MMM d, yyyy")}</span>
              {" "}&mdash; Select an end date
            </p>
          )}
          {startDate && endDate && (
            <div className="rounded-md border p-3 space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="font-medium">{format(startDate, "MMM d, yyyy")} at 8:00 AM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pickup</span>
                <span className="font-medium">
                  {format(addDays(endDate, 1), "MMM d, yyyy")} at 8:00 AM
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Duration</span>
                <Badge variant="secondary">
                  {numberOfDays} {numberOfDays === 1 ? "day" : "days"}
                </Badge>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
