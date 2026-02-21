import { v } from "convex/values";
import { query } from "./_generated/server";

// Helper: get start of day timestamp (midnight)
function startOfDay(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

// Helper: check if two date ranges overlap
// A booking with [startDate, endDate] overlaps a query date if
// the query date falls within [startDate, endDate] inclusive
function dateRangesOverlap(
  bookingStart: number,
  bookingEnd: number,
  queryStart: number,
  queryEnd: number
): boolean {
  const bStart = startOfDay(bookingStart);
  const bEnd = startOfDay(bookingEnd);
  const qStart = startOfDay(queryStart);
  const qEnd = startOfDay(queryEnd);
  return bStart <= qEnd && bEnd >= qStart;
}

// ============ QUERIES ============

/**
 * Get availability for all rental items across a date range.
 * Returns each item with its total stock and how many are booked,
 * so the client can compute available = totalStock - booked.
 * Implements venue-karaoke logic: when venue is booked on overlapping dates,
 * 1 karaoke unit is reserved for the venue.
 */
export const getAvailability = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    // Get all active rental items
    const rentalItems = await ctx.db
      .query("rentalItems")
      .withIndex("by_isActive", (q) => q.eq("isActive", true))
      .collect();

    // Get all active (non-cancelled) bookings that overlap the date range
    const allBookings = await ctx.db.query("bookings").collect();
    const overlappingBookings = allBookings.filter(
      (b) =>
        b.bookingStatus !== "cancelled" &&
        dateRangesOverlap(b.startDate, b.endDate, args.startDate, args.endDate)
    );

    // Check if venue is booked in this date range
    const venueBookedInRange = overlappingBookings.some(
      (b) => b.includesVenue
    );

    // Calculate booked quantities per rental item
    const bookedQuantities: Record<string, number> = {};

    for (const booking of overlappingBookings) {
      for (const item of booking.items) {
        const id = item.rentalItemId;
        bookedQuantities[id] = (bookedQuantities[id] || 0) + item.quantity;
      }
    }

    // Build availability response
    return rentalItems.map((item) => {
      const booked = bookedQuantities[item._id] || 0;
      let effectiveStock = item.totalStock;

      // Venue-karaoke logic: when venue is booked, 1 karaoke is reserved
      if (venueBookedInRange && item.category === "karaoke") {
        effectiveStock = Math.max(0, effectiveStock - 1);
      }

      const available = Math.max(0, effectiveStock - booked);

      return {
        _id: item._id,
        name: item.name,
        category: item.category,
        totalStock: item.totalStock,
        effectiveStock,
        booked,
        available,
        venueReserved: venueBookedInRange && item.category === "karaoke",
      };
    });
  },
});

/**
 * Get venue availability for a date range.
 * Returns an array of dates where the venue is booked.
 */
export const getVenueAvailability = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    // Get all non-cancelled bookings that include the venue
    const allBookings = await ctx.db.query("bookings").collect();
    const venueBookings = allBookings.filter(
      (b) => b.includesVenue && b.bookingStatus !== "cancelled"
    );

    // Collect all booked dates within the query range
    const bookedDates: number[] = [];
    const qStart = startOfDay(args.startDate);
    const qEnd = startOfDay(args.endDate);

    for (const booking of venueBookings) {
      const bStart = startOfDay(booking.startDate);
      const bEnd = startOfDay(booking.endDate);

      // Walk through each day the booking covers
      let current = Math.max(bStart, qStart);
      const end = Math.min(bEnd, qEnd);

      while (current <= end) {
        bookedDates.push(current);
        current += 24 * 60 * 60 * 1000;
      }
    }

    // Deduplicate
    const uniqueBookedDates = [...new Set(bookedDates)].sort();

    return {
      bookedDates: uniqueBookedDates,
      totalBookingsInRange: venueBookings.filter((b) =>
        dateRangesOverlap(b.startDate, b.endDate, args.startDate, args.endDate)
      ).length,
    };
  },
});

/**
 * Get all bookings and item availability for a specific date.
 * Used to show detailed breakdown when clicking on a calendar date.
 */
export const getBookedItemsForDate = query({
  args: {
    date: v.number(),
  },
  handler: async (ctx, args) => {
    const queryDate = startOfDay(args.date);

    // Get all active rental items
    const rentalItems = await ctx.db
      .query("rentalItems")
      .withIndex("by_isActive", (q) => q.eq("isActive", true))
      .collect();

    // Get bookings overlapping this date
    const allBookings = await ctx.db.query("bookings").collect();
    const dateBookings = allBookings.filter(
      (b) =>
        b.bookingStatus !== "cancelled" &&
        startOfDay(b.startDate) <= queryDate &&
        startOfDay(b.endDate) >= queryDate
    );

    // Check if venue is booked on this date
    const venueBookedOnDate = dateBookings.some((b) => b.includesVenue);

    // Calculate booked quantities per item for this date
    const bookedQuantities: Record<string, number> = {};
    for (const booking of dateBookings) {
      for (const item of booking.items) {
        const id = item.rentalItemId;
        bookedQuantities[id] = (bookedQuantities[id] || 0) + item.quantity;
      }
    }

    const itemAvailability = rentalItems.map((item) => {
      const booked = bookedQuantities[item._id] || 0;
      let effectiveStock = item.totalStock;

      if (venueBookedOnDate && item.category === "karaoke") {
        effectiveStock = Math.max(0, effectiveStock - 1);
      }

      const available = Math.max(0, effectiveStock - booked);

      return {
        _id: item._id,
        name: item.name,
        category: item.category,
        totalStock: item.totalStock,
        effectiveStock,
        booked,
        available,
      };
    });

    return {
      date: queryDate,
      venueBooked: venueBookedOnDate,
      bookingCount: dateBookings.length,
      items: itemAvailability,
      bookings: dateBookings.map((b) => ({
        _id: b._id,
        bookingType: b.bookingType,
        bookingStatus: b.bookingStatus,
        includesVenue: b.includesVenue,
        items: b.items,
        startDate: b.startDate,
        endDate: b.endDate,
        numberOfDays: b.numberOfDays,
      })),
    };
  },
});
