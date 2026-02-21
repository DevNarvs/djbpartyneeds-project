"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { BookingCard } from "@/components/booking/booking-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import Link from "next/link";
import type { BookingStatus } from "@/types";

const STATUS_FILTERS: { label: string; value: BookingStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export default function BookingsPage() {
  const { sessionToken } = useAuth();
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");

  const bookings = useQuery(
    api.bookings.listClientBookings,
    sessionToken
      ? {
          sessionToken,
          status: statusFilter === "all" ? undefined : statusFilter,
        }
      : "skip"
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Bookings</h1>
          <p className="text-muted-foreground">
            View and manage your reservations
          </p>
        </div>
        <Button asChild>
          <Link href="/book">New Booking</Link>
        </Button>
      </div>

      {/* Status filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => (
          <Button
            key={filter.value}
            variant={statusFilter === filter.value ? "default" : "outline"}
            size="sm"
            className={`rounded-full ${statusFilter === filter.value ? "bg-primary text-white shadow-md shadow-primary/20" : "border-border hover:bg-primary/5"}`}
            onClick={() => setStatusFilter(filter.value)}
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {/* Bookings list */}
      {bookings === undefined ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="py-16 text-center elevated rounded-2xl">
          <h3 className="text-lg font-medium">No bookings found</h3>
          <p className="mt-1 text-muted-foreground">
            {statusFilter === "all"
              ? "You haven't made any bookings yet."
              : `No ${statusFilter.replace("_", " ")} bookings found.`}
          </p>
          <Button asChild className="mt-4">
            <Link href="/book">Create Your First Booking</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <BookingCard
              key={booking._id}
              id={booking._id}
              bookingType={booking.bookingType}
              bookingStatus={booking.bookingStatus}
              packageName={booking.packageName}
              items={booking.items}
              includesVenue={booking.includesVenue}
              startDate={booking.startDate}
              endDate={booking.endDate}
              numberOfDays={booking.numberOfDays}
              deliveryAddress={booking.deliveryAddress}
              totalAmount={booking.totalAmount}
              createdAt={booking.createdAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}
