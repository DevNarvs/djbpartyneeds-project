"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { VenueForm } from "@/components/admin/venue-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function AdminVenuePage() {
  const { user, isLoading: authLoading } = useAuth();
  const venue = useQuery(api.venue.getVenue);

  if (authLoading || venue === undefined) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-48 mb-6" />
        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-lg" />
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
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

  if (venue === null) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Venue Not Initialized</h1>
        <p className="mt-2 text-muted-foreground">
          The venue has not been set up yet. Run the seed script to initialize
          it.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Venue Management</h1>
        <p className="text-muted-foreground">
          Edit venue details, pricing, and amenities
        </p>
      </div>

      <div className="max-w-2xl">
        <VenueForm
          venue={{
            name: venue.name,
            description: venue.description,
            images: venue.images,
            imageUrls: venue.imageUrls,
            capacity: venue.capacity,
            pricePerDay: venue.pricePerDay,
            amenities: venue.amenities,
            address: venue.address,
            isActive: venue.isActive,
          }}
        />
      </div>
    </div>
  );
}
