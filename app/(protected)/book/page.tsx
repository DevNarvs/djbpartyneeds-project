"use client";

import { BookingCartProvider } from "@/contexts/booking-cart-context";
import { BookingFlow } from "@/components/booking/booking-flow";

export default function BookPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <BookingCartProvider>
        <BookingFlow />
      </BookingCartProvider>
    </div>
  );
}
