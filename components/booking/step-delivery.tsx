"use client";

import { useBooking } from "@/hooks/use-booking";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect } from "react";

export function StepDelivery() {
  const { cart, setDeliveryAddress, setDeliveryNotes, setSpecialRequests, nextStep, prevStep } =
    useBooking();
  const { user } = useAuth();

  // Pre-fill address from user profile if empty
  useEffect(() => {
    if (!cart.deliveryAddress && user?.address) {
      setDeliveryAddress(user.address);
    }
  }, [cart.deliveryAddress, user?.address, setDeliveryAddress]);

  return (
    <div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight">Delivery Details</h2>
      <p className="mb-6 text-muted-foreground">
        All items are delivered at 8:00 AM on your start date and picked up at
        8:00 AM the day after your end date.
      </p>

      <div className="max-w-lg elevated rounded-2xl p-6 space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Delivery Address</label>
          <Input
            value={cart.deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            placeholder="123 Main St, Barangay, City"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">
            Delivery Notes (optional)
          </label>
          <textarea
            className="flex min-h-[80px] w-full rounded-xl border border-border bg-muted/30 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-0"
            value={cart.deliveryNotes}
            onChange={(e) => setDeliveryNotes(e.target.value)}
            placeholder="Gate code, landmark, special instructions..."
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">
            Special Requests (optional)
          </label>
          <textarea
            className="flex min-h-[80px] w-full rounded-xl border border-border bg-muted/30 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-0"
            value={cart.specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            placeholder="Any special setup requirements or requests..."
          />
        </div>
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <Button
          onClick={nextStep}
          disabled={!cart.deliveryAddress.trim()}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
