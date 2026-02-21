"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { AdminBookingTable } from "@/components/admin/admin-booking-table";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";
import type { BookingStatus, BookingType } from "@/types";

const STATUS_FILTERS: { label: string; value: BookingStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

const TYPE_FILTERS: { label: string; value: BookingType | "all" }[] = [
  { label: "All Types", value: "all" },
  { label: "Equipment", value: "equipment" },
  { label: "Venue", value: "venue" },
  { label: "Package", value: "package" },
];

export default function AdminBookingsPage() {
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");
  const [typeFilter, setTypeFilter] = useState<BookingType | "all">("all");

  const bookings = useQuery(api.bookings.listAllBookings, {
    status: statusFilter === "all" ? undefined : statusFilter,
    bookingType: typeFilter === "all" ? undefined : typeFilter,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Bookings</h1>
        <p className="text-muted-foreground">
          Manage and track all client bookings
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-xl bg-muted/30 p-4">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((filter) => (
            <Button
              key={filter.value}
              variant={statusFilter === filter.value ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(filter.value)}
            >
              {filter.label}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {TYPE_FILTERS.map((filter) => (
            <Button
              key={filter.value}
              variant={typeFilter === filter.value ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setTypeFilter(filter.value)}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      {bookings === undefined ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : (
        <AdminBookingTable bookings={bookings} />
      )}
    </div>
  );
}
