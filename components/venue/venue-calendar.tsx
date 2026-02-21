"use client";

import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays } from "lucide-react";

export function VenueCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5" />
          Availability
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={setSelectedDate}
          disabled={{ before: new Date() }}
          className="rounded-md border mx-auto"
        />

        <div className="flex flex-wrap gap-2 text-sm">
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full bg-green-500" />
            <span className="text-muted-foreground">Available</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-3 w-3 rounded-full bg-red-500" />
            <span className="text-muted-foreground">Booked</span>
          </div>
        </div>

        {selectedDate && (
          <div className="rounded-md border p-3">
            <p className="text-sm font-medium">
              {selectedDate.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
            <Badge variant="outline" className="mt-1 text-green-700 border-green-500/30 bg-green-50">
              Available
            </Badge>
            <p className="mt-1 text-xs text-muted-foreground">
              Real-time availability will be shown once bookings are active.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
