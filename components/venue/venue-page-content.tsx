"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { VenueGallery } from "@/components/venue/venue-gallery";
import { VenueInfo } from "@/components/venue/venue-info";
import { AvailabilityCalendar } from "@/components/calendar/availability-calendar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

export function VenuePageContent() {
  const venue = useQuery(api.venue.getVenue);

  if (venue === undefined) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="aspect-video w-full rounded-lg" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <div>
            <Skeleton className="h-96 w-full rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (venue === null) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Venue Not Available</h1>
        <p className="mt-2 text-muted-foreground">
          The venue has not been set up yet. Please check back later.
        </p>
      </div>
    );
  }

  if (!venue.isActive) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Venue Currently Unavailable</h1>
        <p className="mt-2 text-muted-foreground">
          The venue is not available for bookings at this time. Please check back
          later.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left column: Gallery + Info */}
        <div className="lg:col-span-2 space-y-6">
          <VenueGallery images={venue.imageUrls} venueName={venue.name} />

          <VenueInfo
            name={venue.name}
            description={venue.description}
            capacity={venue.capacity}
            pricePerDay={venue.pricePerDay}
            amenities={venue.amenities}
            address={venue.address}
          />
        </div>

        {/* Right column: Calendar + CTA */}
        <div className="space-y-6">
          <div className="elevated rounded-2xl p-1">
            <AvailabilityCalendar mode="venue" />
          </div>

          <Link href="/book">
            <Button size="lg" className="w-full text-lg btn-shimmer active:scale-[0.98] transition-transform">
              Book Venue
            </Button>
          </Link>

          <p className="text-center text-xs text-muted-foreground">
            Delivery at 8:00 AM, pickup at 8:00 AM the next day
          </p>
        </div>
      </div>
    </div>
  );
}
