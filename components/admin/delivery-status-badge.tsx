"use client";

import { Badge } from "@/components/ui/badge";
import { Package, Truck, CheckCircle, ArrowUpFromLine } from "lucide-react";
import type { DeliveryStatus } from "@/types";

interface DeliveryStatusBadgeProps {
  status: DeliveryStatus;
  size?: "sm" | "default";
}

const statusConfig: Record<
  DeliveryStatus,
  { label: string; className: string; icon: typeof Package }
> = {
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border border-amber-200",
    icon: Package,
  },
  dispatched: {
    label: "Dispatched",
    className: "bg-blue-50 text-blue-700 border border-blue-200",
    icon: Truck,
  },
  delivered: {
    label: "Delivered",
    className: "bg-green-50 text-green-700 border border-green-200",
    icon: CheckCircle,
  },
  picked_up: {
    label: "Picked Up",
    className: "bg-muted text-muted-foreground border border-border",
    icon: ArrowUpFromLine,
  },
};

export function DeliveryStatusBadge({
  status,
  size = "default",
}: DeliveryStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge
      variant="outline"
      className={`rounded-full ${config.className} ${size === "sm" ? "text-xs px-1.5 py-0" : ""}`}
    >
      <Icon className={`mr-1 ${size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5"}`} />
      {config.label}
    </Badge>
  );
}
