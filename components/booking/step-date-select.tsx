"use client";

import { useState } from "react";
import { useBooking } from "@/hooks/use-booking";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { calculateNumberOfDays, getDeliveryTime, getPickupTime } from "@/lib/pricing";

export function StepDateSelect() {
  const { cart, setDates, nextStep, prevStep } = useBooking();

  const [startDate, setStartDate] = useState<Date | undefined>(
    cart.startDate ?? undefined
  );
  const [endDate, setEndDate] = useState<Date | undefined>(
    cart.endDate ?? undefined
  );

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const handleStartSelect = (date: Date | undefined) => {
    if (!date) return;
    setStartDate(date);
    // If end date is before start date, reset it
    if (endDate && date > endDate) {
      setEndDate(date);
    }
    // If no end date yet, default to same day
    if (!endDate) {
      setEndDate(date);
    }
  };

  const handleEndSelect = (date: Date | undefined) => {
    if (!date) return;
    if (startDate && date < startDate) return;
    setEndDate(date);
  };

  const handleContinue = () => {
    if (!startDate || !endDate) return;
    const days = calculateNumberOfDays(startDate, endDate);
    setDates(startDate, endDate, days);
    nextStep();
  };

  const numberOfDays =
    startDate && endDate ? calculateNumberOfDays(startDate, endDate) : 0;

  return (
    <div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight">Select Dates</h2>
      <p className="mb-6 text-muted-foreground">
        Choose your rental dates. Delivery at 8:00 AM on the start date, pickup
        at 8:00 AM the day after the end date.
      </p>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="mb-2 font-medium">Start Date (Delivery Day)</h3>
          <Calendar
            mode="single"
            selected={startDate}
            onSelect={handleStartSelect}
            disabled={(date) => date < tomorrow}
            className="rounded-2xl border"
          />
        </div>
        <div>
          <h3 className="mb-2 font-medium">End Date (Last Rental Day)</h3>
          <Calendar
            mode="single"
            selected={endDate}
            onSelect={handleEndSelect}
            disabled={(date) =>
              date < tomorrow || (startDate ? date < startDate : false)
            }
            className="rounded-2xl border"
          />
        </div>
      </div>

      {startDate && endDate && (
        <Card className="mt-6 elevated rounded-2xl border-primary/20 bg-primary/[0.03]">
          <CardContent className="p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Delivery</p>
                <p className="font-medium">
                  {getDeliveryTime(startDate).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  at 8:00 AM
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pickup</p>
                <p className="font-medium">
                  {getPickupTime(endDate).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  at 8:00 AM
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="font-medium">
                  {numberOfDays} day{numberOfDays !== 1 ? "s" : ""} (
                  {numberOfDays * 24} hours)
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={handleContinue} disabled={!startDate || !endDate}>
          Continue
        </Button>
      </div>
    </div>
  );
}
