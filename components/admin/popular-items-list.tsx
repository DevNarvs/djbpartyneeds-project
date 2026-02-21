"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const categoryLabels: Record<string, string> = {
  karaoke: "Karaoke",
  table_small: "Small Table",
  table_large: "Large Table",
  chair: "Chair",
  tent: "Tent",
};

export function PopularItemsList() {
  const items = useQuery(api.analytics.getPopularItems);

  if (items === undefined) {
    return (
      <Card className="elevated rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base tracking-tight">Popular Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-8 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="elevated rounded-2xl">
      <CardHeader>
        <CardTitle className="text-base tracking-tight">Popular Items</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">
            No booking data yet
          </p>
        ) : (
          <div className="space-y-1">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl hover:bg-muted/40 transition-colors p-3"
              >
                <div className="flex items-center gap-3">
                  <span className="font-serif text-lg font-bold text-primary">
                    {index + 1}
                  </span>
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <Badge variant="outline" className="text-xs rounded-full">
                      {categoryLabels[item.category] ?? item.category}
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{item.bookingCount} bookings</p>
                  <p className="text-xs text-muted-foreground">
                    {item.totalQuantity} units total
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
