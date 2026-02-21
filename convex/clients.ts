import { v } from "convex/values";
import { query } from "./_generated/server";

// ============ QUERIES ============

export const listClients = query({
  args: {
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const users = await ctx.db.query("users").collect();
    let clients = users.filter((u) => u.role === "client");

    if (args.search) {
      const term = args.search.toLowerCase();
      clients = clients.filter(
        (c) =>
          c.fullName.toLowerCase().includes(term) ||
          c.email.toLowerCase().includes(term) ||
          c.phone.toLowerCase().includes(term)
      );
    }

    // Get booking counts and total spending for each client
    const allBookings = await ctx.db.query("bookings").collect();

    return clients.map((client) => {
      const clientBookings = allBookings.filter(
        (b) => b.userId === client._id && b.bookingStatus !== "cancelled"
      );
      const totalSpent = clientBookings.reduce(
        (sum, b) => sum + b.totalAmount,
        0
      );

      return {
        _id: client._id,
        fullName: client.fullName,
        email: client.email,
        phone: client.phone,
        address: client.address,
        createdAt: client.createdAt,
        bookingCount: clientBookings.length,
        totalSpent,
      };
    });
  },
});

export const getClientProfile = query({
  args: { clientId: v.id("users") },
  handler: async (ctx, args) => {
    const client = await ctx.db.get(args.clientId);
    if (!client) return null;

    // Get all bookings for this client
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_userId", (q) => q.eq("userId", args.clientId))
      .collect();

    // Sort newest first
    bookings.sort((a, b) => b.createdAt - a.createdAt);

    // Resolve booking details
    const resolvedBookings = await Promise.all(
      bookings.map(async (booking) => {
        const resolvedItems = await Promise.all(
          booking.items.map(async (item) => {
            const rentalItem = await ctx.db.get(item.rentalItemId);
            return {
              ...item,
              name: rentalItem?.name ?? "Unknown Item",
            };
          })
        );

        let packageName = null;
        if (booking.packageId) {
          const pkg = await ctx.db.get(booking.packageId);
          packageName = pkg?.name ?? null;
        }

        return {
          ...booking,
          items: resolvedItems,
          packageName,
        };
      })
    );

    const activeBookings = bookings.filter(
      (b) => b.bookingStatus !== "cancelled"
    );
    const totalSpent = activeBookings.reduce(
      (sum, b) => sum + b.totalAmount,
      0
    );

    return {
      _id: client._id,
      fullName: client.fullName,
      email: client.email,
      phone: client.phone,
      address: client.address,
      createdAt: client.createdAt,
      bookings: resolvedBookings,
      totalSpent,
      totalBookings: activeBookings.length,
    };
  },
});

export const getClientBookingStats = query({
  args: { clientId: v.id("users") },
  handler: async (ctx, args) => {
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_userId", (q) => q.eq("userId", args.clientId))
      .collect();

    const activeBookings = bookings.filter(
      (b) => b.bookingStatus !== "cancelled"
    );

    const totalSpent = activeBookings.reduce(
      (sum, b) => sum + b.totalAmount,
      0
    );
    const avgSpend =
      activeBookings.length > 0 ? totalSpent / activeBookings.length : 0;

    // Count booking types
    const typeCounts: Record<string, number> = {};
    for (const b of activeBookings) {
      typeCounts[b.bookingType] = (typeCounts[b.bookingType] || 0) + 1;
    }

    // Find most rented items
    const itemCounts: Record<string, number> = {};
    for (const b of activeBookings) {
      for (const item of b.items) {
        itemCounts[item.rentalItemId] =
          (itemCounts[item.rentalItemId] || 0) + item.quantity;
      }
    }

    // Resolve top items
    const sortedItems = Object.entries(itemCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5);

    const favoriteItems = await Promise.all(
      sortedItems.map(async ([id, count]) => {
        const item = await ctx.db.get(id as never);
        return {
          name: (item as { name?: string })?.name ?? "Unknown",
          count,
        };
      })
    );

    return {
      totalBookings: activeBookings.length,
      totalSpent,
      avgSpend: Math.round(avgSpend),
      bookingsByType: typeCounts,
      favoriteItems,
      lastBookingDate: activeBookings[0]
        ? Math.max(...activeBookings.map((b) => b.createdAt))
        : null,
    };
  },
});
