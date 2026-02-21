"use client";

import { useBooking } from "@/hooks/use-booking";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Calendar, MapPin } from "lucide-react";

export function StepConfirmation() {
  const router = useRouter();
  const { cart, resetCart } = useBooking();

  const handleViewBookings = () => {
    resetCart();
    router.push("/bookings");
  };

  const handleNewBooking = () => {
    resetCart();
  };

  return (
    <div className="flex flex-col items-center text-center">
      <div className="mb-6 rounded-full bg-gradient-to-br from-green-400 to-green-600 p-4 shadow-lg shadow-green-500/20">
        <CheckCircle2 className="h-16 w-16 text-white" />
      </div>

      <h2 className="mb-2 text-3xl font-bold tracking-tight">Booking Confirmed!</h2>
      <p className="mb-8 max-w-md text-muted-foreground">
        Your booking has been successfully created.
        {(cart.paymentMethod === "qrph" || cart.paymentMethod === "instapay")
          ? " Please upload your payment proof from the booking details page so the admin can verify your payment."
          : " You will receive a confirmation once it has been reviewed by our team."}
      </p>

      <Card className="mb-8 w-full max-w-md elevated rounded-2xl border-border">
        <CardContent className="space-y-4 p-6">
          <h3 className="font-semibold">Booking Summary</h3>

          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div className="text-left">
                <p className="font-medium">
                  {cart.startDate?.toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                  {cart.endDate &&
                    cart.startDate?.getTime() !== cart.endDate?.getTime() && (
                      <>
                        {" - "}
                        {cart.endDate.toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </>
                    )}
                </p>
                <p className="text-muted-foreground">
                  {cart.numberOfDays} day{cart.numberOfDays !== 1 ? "s" : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <div className="text-left">
                <p className="font-medium">{cart.deliveryAddress}</p>
                <p className="text-muted-foreground">Delivery at 8:00 AM</p>
              </div>
            </div>
          </div>

          <div className="font-mono elevated rounded-xl bg-muted/50 px-6 py-3">
            <p className="text-xs text-muted-foreground">Payment Method</p>
            <p className="font-medium">
              {cart.paymentMethod === "qrph"
                ? "QRPH"
                : cart.paymentMethod === "instapay"
                  ? "InstaPay"
                  : "Pay Later (Cash on Delivery)"}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button variant="outline" onClick={handleNewBooking}>
          New Booking
        </Button>
        <Button onClick={handleViewBookings} className="btn-shimmer">View My Bookings</Button>
      </div>
    </div>
  );
}
