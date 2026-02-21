"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Id } from "@/convex/_generated/dataModel";
import { Mail, Phone, MapPin, Calendar, ShoppingBag, TrendingUp } from "lucide-react";

const bookingStatusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "outline",
  confirmed: "default",
  in_progress: "default",
  completed: "secondary",
  cancelled: "destructive",
};

interface ClientProfileProps {
  clientId: Id<"users">;
}

export function ClientProfile({ clientId }: ClientProfileProps) {
  const profile = useQuery(api.clients.getClientProfile, { clientId });
  const stats = useQuery(api.clients.getClientBookingStats, { clientId });

  if (profile === undefined || stats === undefined) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (profile === null) {
    return <p className="text-muted-foreground">Client not found.</p>;
  }

  return (
    <div className="space-y-6">
      {/* Client Info */}
      <div>
        <h3 className="text-xl font-semibold tracking-tight">{profile.fullName}</h3>
        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="h-4 w-4" />
            {profile.email}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="h-4 w-4" />
            {profile.phone || "No phone"}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {profile.address || "No address"}
          </div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Calendar className="h-4 w-4" />
            Joined {new Date(profile.createdAt).toLocaleDateString()}
          </div>
        </div>
      </div>

      <Separator />

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="elevated rounded-2xl">
          <CardContent className="p-4 text-center">
            <ShoppingBag className="mx-auto h-5 w-5 text-muted-foreground mb-1" />
            <p className="text-2xl font-bold tracking-tight">{stats.totalBookings}</p>
            <p className="text-xs text-muted-foreground">Bookings</p>
          </CardContent>
        </Card>
        <Card className="elevated rounded-2xl">
          <CardContent className="p-4 text-center">
            <TrendingUp className="mx-auto h-5 w-5 text-muted-foreground mb-1" />
            <p className="text-2xl font-bold tracking-tight">
              &#8369;{stats.totalSpent.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">Total Spent</p>
          </CardContent>
        </Card>
        <Card className="elevated rounded-2xl">
          <CardContent className="p-4 text-center">
            <TrendingUp className="mx-auto h-5 w-5 text-muted-foreground mb-1" />
            <p className="text-2xl font-bold tracking-tight">
              &#8369;{stats.avgSpend.toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">Avg. Spend</p>
          </CardContent>
        </Card>
      </div>

      {/* Favorite Items */}
      {stats.favoriteItems.length > 0 && (
        <Card className="elevated rounded-2xl">
          <CardHeader>
            <CardTitle className="text-sm tracking-tight">Favorite Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {stats.favoriteItems.map((item, i) => (
                <Badge key={i} variant="secondary" className="rounded-full">
                  {item.name} ({item.count}x)
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Separator />

      {/* Booking History */}
      <div>
        <h4 className="text-sm font-semibold tracking-tight mb-3">Booking History</h4>
        {profile.bookings.length === 0 ? (
          <p className="text-sm text-muted-foreground">No bookings yet.</p>
        ) : (
          <div className="elevated rounded-2xl overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Date</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Type</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Items</TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</TableHead>
                  <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {profile.bookings.slice(0, 10).map((booking) => (
                  <TableRow key={booking._id} className="hover:bg-muted/30 transition-colors duration-150">
                    <TableCell className="text-xs">
                      {new Date(booking.startDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs capitalize rounded-full">
                        {booking.bookingType}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">
                      {booking.packageName
                        ? booking.packageName
                        : booking.items
                            .map((i) => `${i.quantity}x ${i.name}`)
                            .join(", ")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          bookingStatusVariant[booking.bookingStatus] ?? "outline"
                        }
                        className="text-xs capitalize rounded-full"
                      >
                        {booking.bookingStatus.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs">
                      &#8369;{booking.totalAmount.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
