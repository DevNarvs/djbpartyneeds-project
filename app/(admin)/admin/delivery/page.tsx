"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { DeliverySchedule } from "@/components/admin/delivery-schedule";
import { DeliveryStatusBadge } from "@/components/admin/delivery-status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatPrice } from "@/lib/pricing";
import { ShieldAlert, Truck, CalendarDays, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import type { DeliveryStatus } from "@/types";

export default function AdminDeliveryPage() {
  const { user, isLoading: authLoading } = useAuth();
  const todayDeliveries = useQuery(api.bookings.getTodayDeliveries);
  const todayPickups = useQuery(api.bookings.getTodayPickups);

  const [historyFilter, setHistoryFilter] = useState<DeliveryStatus | "all">(
    "all"
  );
  const deliveryHistory = useQuery(api.bookings.getDeliveryHistory, {
    deliveryStatus:
      historyFilter === "all" ? undefined : historyFilter,
  });

  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="mb-8 h-10 w-64" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-destructive mb-4" />
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="mt-2 text-muted-foreground">
          You must be an admin to access this page.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block text-primary underline hover:no-underline"
        >
          Go to Home
        </Link>
      </div>
    );
  }

  const isLoading =
    todayDeliveries === undefined ||
    todayPickups === undefined ||
    deliveryHistory === undefined;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Delivery Management</h1>
        <p className="mt-1 text-muted-foreground">
          Track deliveries, pickups, and manage delivery schedules
        </p>
      </div>

      <Tabs defaultValue="today">
        <TabsList className="mb-6">
          <TabsTrigger value="today" className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4" />
            Today
            {todayDeliveries && todayPickups && (
              <Badge variant="secondary" className="ml-1">
                {todayDeliveries.length + todayPickups.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <Truck className="h-4 w-4" />
            History
          </TabsTrigger>
        </TabsList>

        {/* Today's Schedule Tab */}
        <TabsContent value="today">
          {isLoading ? (
            <div className="grid gap-6 md:grid-cols-2">
              <Skeleton className="h-96" />
              <Skeleton className="h-96" />
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              <DeliverySchedule
                bookings={todayDeliveries ?? []}
                type="delivery"
              />
              <DeliverySchedule
                bookings={todayPickups ?? []}
                type="pickup"
              />
            </div>
          )}
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-muted/30 p-4">
            <span className="text-sm font-medium">Filter by status:</span>
            <Select
              value={historyFilter}
              onValueChange={(val) =>
                setHistoryFilter(val as DeliveryStatus | "all")
              }
            >
              <SelectTrigger className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="dispatched">Dispatched</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="picked_up">Picked Up</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {deliveryHistory === undefined ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : deliveryHistory.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground">
                  No delivery history found
                  {historyFilter !== "all"
                    ? ` with status "${historyFilter.replace("_", " ")}"`
                    : ""}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {deliveryHistory.map((booking) => (
                <Card key={booking._id}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <p className="font-medium">{booking.clientName}</p>
                        <DeliveryStatusBadge
                          status={booking.deliveryStatus}
                          size="sm"
                        />
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <CalendarDays className="h-3 w-3" />
                          {new Date(booking.startDate).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" }
                          )}
                          {" - "}
                          {new Date(booking.endDate).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric", year: "numeric" }
                          )}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {booking.deliveryAddress.length > 40
                            ? booking.deliveryAddress.slice(0, 40) + "..."
                            : booking.deliveryAddress}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {booking.includesVenue ? "Venue + " : ""}
                        {booking.items
                          .map((item) => `${item.name} x${item.quantity}`)
                          .join(", ")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {formatPrice(booking.totalAmount)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {booking.numberOfDays} day
                        {booking.numberOfDays !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
