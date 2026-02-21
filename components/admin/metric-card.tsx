"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useSpotlight } from "@/hooks/use-spotlight";
import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
}: MetricCardProps) {
  const { onMouseMove } = useSpotlight();

  return (
    <Card
      className="card-spotlight elevated elevated-hover rounded-2xl"
      onMouseMove={onMouseMove}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-1 text-3xl font-bold tracking-tight">{value}</p>
            {subtitle && (
              <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
            )}
            {trend && (
              <span
                className={`mt-2 inline-flex items-center text-xs font-medium rounded-full px-2 py-0.5 ${
                  trend.value >= 0
                    ? "text-green-600 bg-green-50"
                    : "text-red-600 bg-red-50"
                }`}
              >
                {trend.value >= 0 ? "+" : ""}
                {trend.value}% {trend.label}
              </span>
            )}
          </div>
          <div className="rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 p-3">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
