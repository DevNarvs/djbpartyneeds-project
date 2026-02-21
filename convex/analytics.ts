import { v } from "convex/values";
import { query } from "./_generated/server";

// Dashboard metrics: total bookings, revenue, active clients, pending bookings
export const getDashboardMetrics = query({
  handler: async (ctx) => {
    const allBookings = await ctx.db.query("bookings").collect();
    const allUsers = await ctx.db.query("users").collect();

    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

    const activeBookings = allBookings.filter(
      (b) => b.bookingStatus !== "cancelled"
    );
    const recentBookings = activeBookings.filter(
      (b) => b.createdAt >= thirtyDaysAgo
    );

    const totalRevenue = activeBookings
      .filter((b) => b.paymentStatus === "paid")
      .reduce((sum, b) => sum + b.totalAmount, 0);

    const monthlyRevenue = recentBookings
      .filter((b) => b.paymentStatus === "paid")
      .reduce((sum, b) => sum + b.totalAmount, 0);

    const pendingBookings = allBookings.filter(
      (b) => b.bookingStatus === "pending"
    ).length;

    const confirmedBookings = allBookings.filter(
      (b) => b.bookingStatus === "confirmed"
    ).length;

    const totalClients = allUsers.filter((u) => u.role === "client").length;

    const upcomingBookings = activeBookings.filter(
      (b) =>
        b.startDate > now &&
        ["pending", "confirmed"].includes(b.bookingStatus)
    ).length;

    return {
      totalBookings: activeBookings.length,
      totalRevenue,
      monthlyRevenue,
      monthlyBookings: recentBookings.length,
      pendingBookings,
      confirmedBookings,
      totalClients,
      upcomingBookings,
    };
  },
});

// Revenue by period (last 12 months)
export const getRevenueByPeriod = query({
  handler: async (ctx) => {
    const bookings = await ctx.db.query("bookings").collect();
    const paidBookings = bookings.filter(
      (b) => b.bookingStatus !== "cancelled" && b.paymentStatus === "paid"
    );

    // Group by month for last 12 months
    const months: { month: string; revenue: number }[] = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = date.getTime();
      const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1);
      const monthEnd = nextMonth.getTime();

      const monthLabel = date.toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      });

      const revenue = paidBookings
        .filter((b) => b.createdAt >= monthStart && b.createdAt < monthEnd)
        .reduce((sum, b) => sum + b.totalAmount, 0);

      months.push({ month: monthLabel, revenue });
    }

    return months;
  },
});

// Booking volume by period (last 12 months)
export const getBookingVolumeByPeriod = query({
  handler: async (ctx) => {
    const bookings = await ctx.db.query("bookings").collect();
    const activeBookings = bookings.filter(
      (b) => b.bookingStatus !== "cancelled"
    );

    const months: { month: string; count: number }[] = [];
    const now = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStart = date.getTime();
      const nextMonth = new Date(date.getFullYear(), date.getMonth() + 1, 1);
      const monthEnd = nextMonth.getTime();

      const monthLabel = date.toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      });

      const count = activeBookings.filter(
        (b) => b.createdAt >= monthStart && b.createdAt < monthEnd
      ).length;

      months.push({ month: monthLabel, count });
    }

    return months;
  },
});

// Popular rental items (by booking frequency)
export const getPopularItems = query({
  handler: async (ctx) => {
    const bookings = await ctx.db.query("bookings").collect();
    const activeBookings = bookings.filter(
      (b) => b.bookingStatus !== "cancelled"
    );

    const itemCounts: Record<string, { count: number; totalQuantity: number }> = {};

    for (const booking of activeBookings) {
      for (const item of booking.items) {
        const id = item.rentalItemId;
        if (!itemCounts[id]) {
          itemCounts[id] = { count: 0, totalQuantity: 0 };
        }
        itemCounts[id].count += 1;
        itemCounts[id].totalQuantity += item.quantity;
      }
    }

    // Resolve item names and sort by frequency
    const items = await Promise.all(
      Object.entries(itemCounts).map(async ([id, data]) => {
        const rentalItem = await ctx.db.get(id as never);
        return {
          id,
          name: (rentalItem as { name?: string })?.name ?? "Unknown",
          category: (rentalItem as { category?: string })?.category ?? "unknown",
          bookingCount: data.count,
          totalQuantity: data.totalQuantity,
        };
      })
    );

    return items.sort((a, b) => b.bookingCount - a.bookingCount).slice(0, 10);
  },
});

// Venue utilization (bookings with venue in last 30 days)
export const getVenueUtilization = query({
  handler: async (ctx) => {
    const bookings = await ctx.db.query("bookings").collect();
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

    const recentBookings = bookings.filter(
      (b) =>
        b.bookingStatus !== "cancelled" &&
        b.createdAt >= thirtyDaysAgo
    );

    const venueBookings = recentBookings.filter((b) => b.includesVenue);
    const totalDays = 30;
    const bookedDays = venueBookings.reduce(
      (sum, b) => sum + b.numberOfDays,
      0
    );

    return {
      totalDays,
      bookedDays: Math.min(bookedDays, totalDays),
      utilization: Math.round((Math.min(bookedDays, totalDays) / totalDays) * 100),
      venueBookingCount: venueBookings.length,
    };
  },
});

// Revenue breakdown by booking type
export const getRevenueBreakdown = query({
  handler: async (ctx) => {
    const bookings = await ctx.db.query("bookings").collect();
    const paidBookings = bookings.filter(
      (b) => b.bookingStatus !== "cancelled" && b.paymentStatus === "paid"
    );

    const breakdown = {
      equipment: 0,
      venue: 0,
      package: 0,
    };

    for (const booking of paidBookings) {
      breakdown[booking.bookingType] += booking.totalAmount;
    }

    return [
      { type: "Equipment", revenue: breakdown.equipment },
      { type: "Venue", revenue: breakdown.venue },
      { type: "Package", revenue: breakdown.package },
    ];
  },
});
