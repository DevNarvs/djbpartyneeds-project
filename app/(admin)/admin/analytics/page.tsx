"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { MetricCard } from "@/components/admin/metric-card";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { BookingVolumeChart } from "@/components/admin/booking-volume-chart";
import { PopularItemsList } from "@/components/admin/popular-items-list";
import { RevenueBreakdownChart } from "@/components/admin/revenue-breakdown-chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/pricing";
import {
  DollarSign,
  CalendarDays,
  Users,
  Clock,
  Building2,
  CalendarCheck,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";

export default function AnalyticsPage() {
  const metrics = useQuery(api.analytics.getDashboardMetrics);
  const venueUtilization = useQuery(api.analytics.getVenueUtilization);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground">
          Detailed business metrics and insights
        </p>
      </div>

      {/* All Metrics */}
      {metrics === undefined ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <MetricCard
            title="Total Revenue"
            value={formatPrice(metrics.totalRevenue)}
            subtitle={`${formatPrice(metrics.monthlyRevenue)} this month`}
            icon={DollarSign}
          />
          <MetricCard
            title="Total Bookings"
            value={metrics.totalBookings}
            subtitle={`${metrics.monthlyBookings} this month`}
            icon={CalendarDays}
          />
          <MetricCard
            title="Total Clients"
            value={metrics.totalClients}
            icon={Users}
          />
          <MetricCard
            title="Pending"
            value={metrics.pendingBookings}
            subtitle={`${metrics.confirmedBookings} confirmed`}
            icon={Clock}
          />
          <MetricCard
            title="Upcoming"
            value={metrics.upcomingBookings}
            subtitle="Scheduled bookings"
            icon={CalendarCheck}
          />
          {venueUtilization && (
            <MetricCard
              title="Venue Utilization"
              value={`${venueUtilization.utilization}%`}
              subtitle={`${venueUtilization.bookedDays}/${venueUtilization.totalDays} days (30d)`}
              icon={Building2}
            />
          )}
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueChart />
        <BookingVolumeChart />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueBreakdownChart />
        <PopularItemsList />
      </div>

      {/* Venue Utilization Detail */}
      {venueUtilization && (
        <Card className="elevated rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base tracking-tight">
              Venue Utilization (Last 30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Booked Days</span>
                <span className="font-medium">
                  {venueUtilization.bookedDays} / {venueUtilization.totalDays}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-muted">
                <div
                  className="h-3 rounded-full bg-primary transition-all"
                  style={{ width: `${venueUtilization.utilization}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Venue Bookings</span>
                <span className="font-medium">
                  {venueUtilization.venueBookingCount}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
