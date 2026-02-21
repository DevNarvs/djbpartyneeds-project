"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from "recharts";

const COLORS = [
  "oklch(0.47 0.22 258)",
  "oklch(0.78 0.16 75)",
  "oklch(0.65 0.18 160)",
  "oklch(0.55 0.18 220)",
  "oklch(0.60 0.15 30)",
];

export function RevenueBreakdownChart() {
  const data = useQuery(api.analytics.getRevenueBreakdown);

  if (data === undefined) {
    return (
      <Card className="elevated rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base tracking-tight">Revenue by Type</CardTitle>
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    );
  }

  const hasData = data.some((d) => d.revenue > 0);

  return (
    <Card className="elevated rounded-2xl">
      <CardHeader>
        <CardTitle className="text-base tracking-tight">Revenue by Type</CardTitle>
      </CardHeader>
      <CardContent>
        {!hasData ? (
          <p className="flex h-64 items-center justify-center text-sm text-muted-foreground">
            No revenue data yet
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={data.filter((d) => d.revenue > 0)}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="revenue"
                nameKey="type"
              >
                {data
                  .filter((d) => d.revenue > 0)
                  .map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
              </Pie>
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
              <Legend
                wrapperStyle={{ color: "oklch(0.44 0.025 260)" }}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
