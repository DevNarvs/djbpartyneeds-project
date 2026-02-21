"use client";

import { useContext } from "react";
import { BookingCartContext } from "@/contexts/booking-cart-context";

export function useBooking() {
  const context = useContext(BookingCartContext);
  if (context === undefined) {
    throw new Error("useBooking must be used within a BookingCartProvider");
  }
  return context;
}
