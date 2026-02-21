"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

interface UseAvailabilityOptions {
  startDate: number | null;
  endDate: number | null;
}

/**
 * Hook for querying rental item and venue availability for a date range.
 * Wraps the Convex availability queries with skip logic when dates aren't selected.
 */
export function useAvailability({ startDate, endDate }: UseAvailabilityOptions) {
  const hasDateRange = startDate !== null && endDate !== null;

  const itemAvailability = useQuery(
    api.availability.getAvailability,
    hasDateRange ? { startDate, endDate } : "skip"
  );

  const venueAvailability = useQuery(
    api.availability.getVenueAvailability,
    hasDateRange ? { startDate, endDate } : "skip"
  );

  const isLoading =
    hasDateRange &&
    (itemAvailability === undefined || venueAvailability === undefined);

  const venueBookedDates = venueAvailability?.bookedDates ?? [];
  const venueBookedSet = new Set(venueBookedDates);

  const isVenueAvailable =
    hasDateRange && venueAvailability
      ? venueAvailability.totalBookingsInRange === 0
      : null;

  const getItemAvailability = (itemId: string) => {
    if (!itemAvailability) return null;
    return itemAvailability.find((item) => item._id === itemId) ?? null;
  };

  const isItemAvailable = (itemId: string, quantity: number): boolean | null => {
    const item = getItemAvailability(itemId);
    if (!item) return null;
    return item.available >= quantity;
  };

  return {
    itemAvailability,
    venueAvailability,
    venueBookedDates,
    venueBookedSet,
    isVenueAvailable,
    isLoading,
    hasDateRange,
    getItemAvailability,
    isItemAvailable,
  };
}

interface UseDateAvailabilityOptions {
  date: number | null;
}

/**
 * Hook for querying availability details for a specific date.
 */
export function useDateAvailability({ date }: UseDateAvailabilityOptions) {
  const dateDetail = useQuery(
    api.availability.getBookedItemsForDate,
    date !== null ? { date } : "skip"
  );

  return {
    dateDetail,
    isLoading: date !== null && dateDetail === undefined,
  };
}
