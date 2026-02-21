"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export function RevenueChart() {
  const data = useQuery(api.analytics.getRevenueByPeriod);

  if (data === undefined) {
    return (
      <Card className="elevated rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base tracking-tight">Revenue (Last 12 Months)</CardTitle>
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
        <CardTitle className="text-base tracking-tight">Revenue (Last 12 Months)</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data}>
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
              tickFormatter={(value) =>
                value >= 1000 ? `${(value / 1000).toFixed(0)}k` : `${value}`
              }
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid oklch(0.92 0.006 260)",
                borderRadius: "12px",
                boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
                color: "oklch(0.15 0.02 250)",
              }}
              formatter={(value: number) => [
                `\u20B1${value.toLocaleString()}`,
                "Revenue",
              ]}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="oklch(0.47 0.22 258)"
              fill="oklch(0.47 0.22 258 / 0.12)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
