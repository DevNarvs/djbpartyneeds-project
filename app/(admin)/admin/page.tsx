"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { MetricCard } from "@/components/admin/metric-card";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { BookingVolumeChart } from "@/components/admin/booking-volume-chart";
import { PopularItemsList } from "@/components/admin/popular-items-list";
import { RevenueBreakdownChart } from "@/components/admin/revenue-breakdown-chart";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/pricing";
import {
  DollarSign,
  CalendarDays,
  Users,
  Clock,
  TrendingUp,
  CalendarCheck,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminDashboardPage() {
  const metrics = useQuery(api.analytics.getDashboardMetrics);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your business metrics
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-lg active:scale-[0.98] transition-transform" asChild>
            <Link href="/admin/bookings">View All Bookings</Link>
          </Button>
          <Button className="btn-shimmer rounded-lg active:scale-[0.98] transition-transform" asChild>
            <Link href="/admin/analytics">Full Analytics</Link>
          </Button>
        </div>
      </div>

      {/* Metric Cards */}
      {metrics === undefined ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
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
            title="Pending Bookings"
            value={metrics.pendingBookings}
            subtitle={`${metrics.upcomingBookings} upcoming`}
            icon={Clock}
          />
        </div>
      )}

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <RevenueChart />
        <BookingVolumeChart />
      </div>

      {/* Bottom Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <PopularItemsList />
        <RevenueBreakdownChart />
      </div>
    </div>
  );
}
