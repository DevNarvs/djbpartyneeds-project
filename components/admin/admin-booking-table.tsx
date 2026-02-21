"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/pricing";
import { Eye } from "lucide-react";

interface BookingItem {
  rentalItemId: string;
  name: string;
  quantity: number;
  pricePerDayAtBooking: number;
}

interface AdminBooking {
  _id: string;
  bookingType: string;
  bookingStatus: string;
  paymentMethod: string;
  paymentStatus: string;
  items: BookingItem[];
  includesVenue: boolean;
  startDate: number;
  endDate: number;
  numberOfDays: number;
  totalAmount: number;
  clientName: string;
  clientEmail: string;
  createdAt: number;
}

const statusColors: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border border-amber-200",
  confirmed: "bg-blue-50 text-blue-700 border border-blue-200",
  in_progress: "bg-sky-50 text-sky-700 border border-sky-200",
  completed: "bg-green-50 text-green-700 border border-green-200",
  cancelled: "bg-red-50 text-red-700 border border-red-200",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  in_progress: "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function AdminBookingTable({ bookings }: { bookings: AdminBooking[] }) {
  if (bookings.length === 0) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        No bookings found matching the current filters.
      </div>
    );
  }

  return (
    <div className="elevated rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/40">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Client
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Type
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Dates
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Status
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Payment
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Total
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking._id} className="border-b border-border/50 transition-colors duration-150 hover:bg-muted/30">
                <td className="px-4 py-3">
                  <div>
                    <p className="font-medium">{booking.clientName}</p>
                    <p className="text-xs text-muted-foreground">
                      {booking.clientEmail}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="outline" className="capitalize rounded-full">
                    {booking.bookingType}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <p>
                      {new Date(booking.startDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                      {booking.startDate !== booking.endDate && (
                        <>
                          {" - "}
                          {new Date(booking.endDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {booking.numberOfDays} day
                      {booking.numberOfDays !== 1 ? "s" : ""}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge
                    className={`rounded-full text-xs font-medium px-2.5 py-1 ${statusColors[booking.bookingStatus] ?? ""}`}
                    variant="secondary"
                  >
                    {statusLabels[booking.bookingStatus] ?? booking.bookingStatus}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div>
                    <Badge
                      variant="outline"
                      className={`rounded-full ${
                        booking.paymentStatus === "paid"
                          ? "border-green-500/50 text-green-600"
                          : ""
                      }`}
                    >
                      {booking.paymentStatus}
                    </Badge>
                    <p className="mt-1 text-xs text-muted-foreground capitalize">
                      {booking.paymentMethod === "pay_later"
                        ? "Cash"
                        : booking.paymentMethod === "qrph"
                          ? "QRPH"
                          : booking.paymentMethod === "instapay"
                            ? "InstaPay"
                            : booking.paymentMethod}
                    </p>
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-medium">
                  {formatPrice(booking.totalAmount)}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" className="rounded-lg active:scale-[0.98] transition-transform" asChild>
                    <Link href={`/admin/bookings/${booking._id}`}>
                      <Eye className="mr-1 h-4 w-4" />
                      View
                    </Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
