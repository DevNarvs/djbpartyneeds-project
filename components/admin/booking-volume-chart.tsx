"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export function BookingVolumeChart() {
  const data = useQuery(api.analytics.getBookingVolumeByPeriod);

  if (data === undefined) {
    return (
      <Card className="elevated rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base tracking-tight">Booking Volume (Last 12 Months)</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="elevated rounded-2xl">
      <CardHeader>
        <CardTitle className="text-base tracking-tight">Booking Volume (Last 12 Months)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.92 0.006 260)" />
            <XAxis
              dataKey="month"
              tick={{ fill: "oklch(0.44 0.025 260)", fontSize: 12 }}
              axisLine={{ stroke: "oklch(0.92 0.006 260)" }}
              tickLine={{ stroke: "oklch(0.92 0.006 260)" }}
            />
            <YAxis
              tick={{ fill: "oklch(0.44 0.025 260)", fontSize: 12 }}
              axisLine={{ stroke: "oklch(0.92 0.006 260)" }}
              tickLine={{ stroke: "oklch(0.92 0.006 260)" }}
              allowDecimals={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid oklch(0.92 0.006 260)",
                borderRadius: "12px",
                boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
                color: "oklch(0.15 0.02 250)",
              }}
              formatter={(value: number) => [value, "Bookings"]}
            />
            <Bar
              dataKey="count"
              fill="oklch(0.47 0.22 258)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
