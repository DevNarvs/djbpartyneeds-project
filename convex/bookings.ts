import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ============ HELPERS ============

function startOfDay(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

function dateRangesOverlap(
  bStart: number,
  bEnd: number,
  qStart: number,
  qEnd: number
): boolean {
  return startOfDay(bStart) <= startOfDay(qEnd) && startOfDay(bEnd) >= startOfDay(qStart);
}

// ============ QUERIES ============

export const getBooking = query({
  args: { id: v.id("bookings") },
  handler: async (ctx, args) => {
    const booking = await ctx.db.get(args.id);
    if (!booking) return null;

    // Resolve item names
    const resolvedItems = await Promise.all(
      booking.items.map(async (item) => {
        const rentalItem = await ctx.db.get(item.rentalItemId);
        return {
          ...item,
          name: rentalItem?.name ?? "Unknown Item",
          category: rentalItem?.category ?? "karaoke",
        };
      })
    );

    // Resolve decoration names
    const resolvedDecorations = await Promise.all(
      booking.decorations.map(async (dec) => {
        const decoration = await ctx.db.get(dec.decorationId);
        return {
          ...dec,
          name: decoration?.name ?? "Unknown Decoration",
        };
      })
    );

    // Resolve package name if applicable
    let packageName = null;
    if (booking.packageId) {
      const pkg = await ctx.db.get(booking.packageId);
      packageName = pkg?.name ?? null;
    }

    // Resolve client name
    const user = await ctx.db.get(booking.userId);

    return {
      ...booking,
      items: resolvedItems,
      decorations: resolvedDecorations,
      packageName,
      clientName: user?.fullName ?? "Unknown",
      clientEmail: user?.email ?? "",
      clientPhone: user?.phone ?? "",
    };
  },
});

export const listClientBookings = query({
  args: {
    sessionToken: v.string(),
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("confirmed"),
        v.literal("in_progress"),
        v.literal("completed"),
        v.literal("cancelled")
      )
    ),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();
    if (!user) return [];

    let bookings = await ctx.db
      .query("bookings")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .collect();

    if (args.status) {
      bookings = bookings.filter((b) => b.bookingStatus === args.status);
    }

    // Sort by creation date, newest first
    bookings.sort((a, b) => b.createdAt - a.createdAt);

    // Resolve item names for display
    return Promise.all(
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
  },
});

// ============ MUTATIONS ============

export const createBooking = mutation({
  args: {
    sessionToken: v.string(),
    bookingType: v.union(
      v.literal("equipment"),
      v.literal("venue"),
      v.literal("package")
    ),
    packageId: v.optional(v.id("packages")),
    items: v.array(
      v.object({
        rentalItemId: v.id("rentalItems"),
        quantity: v.number(),
        pricePerDayAtBooking: v.number(),
      })
    ),
    includesVenue: v.boolean(),
    venuePricePerDayAtBooking: v.optional(v.number()),
    decorations: v.array(
      v.object({
        decorationId: v.id("decorations"),
        priceAtBooking: v.number(),
      })
    ),
    startDate: v.number(),
    endDate: v.number(),
    numberOfDays: v.number(),
    pickupDate: v.number(),
    deliveryAddress: v.string(),
    deliveryNotes: v.optional(v.string()),
    paymentMethod: v.union(v.literal("qrph"), v.literal("instapay"), v.literal("pay_later")),
    promoCode: v.optional(v.string()),
    discountAmount: v.number(),
    deliveryFee: v.number(),
    subtotal: v.number(),
    totalAmount: v.number(),
    specialRequests: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Verify user
    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();
    if (!user) throw new Error("Not authenticated");
    if (user.sessionExpiresAt && user.sessionExpiresAt < Date.now()) {
      throw new Error("Session expired");
    }

    // ---- Double-booking prevention ----
    // Get all active bookings that overlap the requested dates
    const allBookings = await ctx.db.query("bookings").collect();
    const overlapping = allBookings.filter(
      (b) =>
        b.bookingStatus !== "cancelled" &&
        dateRangesOverlap(b.startDate, b.endDate, args.startDate, args.endDate)
    );

    // Check venue availability
    if (args.includesVenue) {
      const venueConflict = overlapping.some((b) => b.includesVenue);
      if (venueConflict) {
        throw new Error(
          "The venue is already booked for the selected dates. Please choose different dates."
        );
      }
    }

    // Check item stock availability
    const venueBookedInRange = overlapping.some((b) => b.includesVenue);
    const bookedQuantities: Record<string, number> = {};
    for (const booking of overlapping) {
      for (const item of booking.items) {
        bookedQuantities[item.rentalItemId] =
          (bookedQuantities[item.rentalItemId] || 0) + item.quantity;
      }
    }

    for (const requestedItem of args.items) {
      const rentalItem = await ctx.db.get(requestedItem.rentalItemId);
      if (!rentalItem) {
        throw new Error("Rental item not found");
      }
      if (!rentalItem.isActive) {
        throw new Error(`${rentalItem.name} is currently unavailable`);
      }

      let effectiveStock = rentalItem.totalStock;
      // Venue-karaoke logic: if venue is booked (by another booking or this one),
      // 1 karaoke is reserved for the venue
      if (
        rentalItem.category === "karaoke" &&
        (venueBookedInRange || args.includesVenue)
      ) {
        effectiveStock = Math.max(0, effectiveStock - 1);
      }

      const alreadyBooked = bookedQuantities[requestedItem.rentalItemId] || 0;
      const available = effectiveStock - alreadyBooked;

      if (requestedItem.quantity > available) {
        throw new Error(
          `Not enough ${rentalItem.name} available. Only ${Math.max(0, available)} left for the selected dates.`
        );
      }
    }

    // Create the booking
    const now = Date.now();
    const { sessionToken: _, ...bookingData } = args;

    const bookingId = await ctx.db.insert("bookings", {
      ...bookingData,
      userId: user._id,
      deliveryStatus: "pending",
      paymentStatus: args.paymentMethod === "pay_later" ? "pending" : "pending",
      bookingStatus: "pending",
      createdAt: now,
      updatedAt: now,
    });

    // TODO: Send booking confirmation email
    // Trigger from frontend action after createBooking succeeds:
    // await runAction(api.emails.sendBookingConfirmation, {
    //   to: user.email, clientName: user.fullName,
    //   bookingId: bookingId, bookingType: args.bookingType,
    //   items: resolved item names, startDate, endDate, numberOfDays,
    //   deliveryAddress, totalAmount,
    // });

    return { bookingId };
  },
});

export const cancelBooking = mutation({
  args: {
    sessionToken: v.string(),
    bookingId: v.id("bookings"),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();
    if (!user) throw new Error("Not authenticated");

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");

    // Only the booking owner or an admin can cancel
    if (booking.userId !== user._id && user.role !== "admin") {
      throw new Error("Unauthorized");
    }

    // Can only cancel pending or confirmed bookings
    if (!["pending", "confirmed"].includes(booking.bookingStatus)) {
      throw new Error(
        `Cannot cancel a booking with status: ${booking.bookingStatus}`
      );
    }

    await ctx.db.patch(args.bookingId, {
      bookingStatus: "cancelled",
      updatedAt: Date.now(),
    });

    // TODO: Send booking cancelled email
    // const bookingUser = await ctx.db.get(booking.userId);
    // Trigger: api.emails.sendBookingCancelled({ to: bookingUser.email, clientName: bookingUser.fullName })

    return { success: true };
  },
});

// Admin: update booking status
export const updateBookingStatus = mutation({
  args: {
    sessionToken: v.string(),
    bookingId: v.id("bookings"),
    bookingStatus: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    adminNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();
    if (!user || user.role !== "admin") {
      throw new Error("Unauthorized: Admin access required");
    }

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");

    const updates: Record<string, unknown> = {
      bookingStatus: args.bookingStatus,
      updatedAt: Date.now(),
    };
    if (args.adminNotes !== undefined) {
      updates.adminNotes = args.adminNotes;
    }

    await ctx.db.patch(args.bookingId, updates);

    // TODO: Send status change emails based on new status
    // if (args.bookingStatus === "confirmed") → api.emails.sendBookingApproved
    // if (args.bookingStatus === "cancelled") → api.emails.sendBookingCancelled
    // if (args.bookingStatus === "completed") → api.emails.sendThankYou

    return { success: true };
  },
});

// Admin: list all bookings
export const listAllBookings = query({
  args: {
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("confirmed"),
        v.literal("in_progress"),
        v.literal("completed"),
        v.literal("cancelled")
      )
    ),
    bookingType: v.optional(
      v.union(
        v.literal("equipment"),
        v.literal("venue"),
        v.literal("package")
      )
    ),
  },
  handler: async (ctx, args) => {
    let bookings;

    if (args.status) {
      bookings = await ctx.db
        .query("bookings")
        .withIndex("by_status", (q) => q.eq("bookingStatus", args.status!))
        .collect();
    } else {
      bookings = await ctx.db.query("bookings").collect();
    }

    if (args.bookingType) {
      bookings = bookings.filter((b) => b.bookingType === args.bookingType);
    }

    // Sort newest first
    bookings.sort((a, b) => b.createdAt - a.createdAt);

    // Resolve client names
    return Promise.all(
      bookings.map(async (booking) => {
        const user = await ctx.db.get(booking.userId);
        const resolvedItems = await Promise.all(
          booking.items.map(async (item) => {
            const rentalItem = await ctx.db.get(item.rentalItemId);
            return { ...item, name: rentalItem?.name ?? "Unknown" };
          })
        );

        return {
          ...booking,
          items: resolvedItems,
          clientName: user?.fullName ?? "Unknown",
          clientEmail: user?.email ?? "",
        };
      })
    );
  },
});

// ============ DELIVERY MANAGEMENT ============

// Admin: update delivery status
export const updateDeliveryStatus = mutation({
  args: {
    sessionToken: v.string(),
    bookingId: v.id("bookings"),
    deliveryStatus: v.union(
      v.literal("pending"),
      v.literal("dispatched"),
      v.literal("delivered"),
      v.literal("picked_up")
    ),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();
    if (!user || user.role !== "admin") {
      throw new Error("Unauthorized: Admin access required");
    }

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");

    // Update delivery status and auto-update booking status as appropriate
    const updates: Record<string, unknown> = {
      deliveryStatus: args.deliveryStatus,
      updatedAt: Date.now(),
    };

    // When dispatched, auto-confirm the booking if still pending
    if (args.deliveryStatus === "dispatched" && booking.bookingStatus === "pending") {
      updates.bookingStatus = "confirmed";
    }

    // When delivered, mark booking as in_progress
    if (args.deliveryStatus === "delivered") {
      updates.bookingStatus = "in_progress";
    }

    // When picked up, mark booking as completed
    if (args.deliveryStatus === "picked_up") {
      updates.bookingStatus = "completed";
    }

    await ctx.db.patch(args.bookingId, updates);

    // TODO: Send delivery status emails
    // if (args.deliveryStatus === "dispatched") → api.emails.sendDeliveryDispatched
    // if (args.deliveryStatus === "picked_up") → api.emails.sendThankYou

    return { success: true };
  },
});

// Get today's deliveries (bookings with delivery scheduled today)
export const getTodayDeliveries = query({
  args: {},
  handler: async (ctx) => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const todayEnd = todayStart + 24 * 60 * 60 * 1000 - 1;

    const allBookings = await ctx.db.query("bookings").collect();

    // Deliveries: bookings whose startDate falls today and aren't cancelled
    const todayDeliveries = allBookings.filter((b) => {
      const deliveryDay = startOfDay(b.startDate);
      return (
        b.bookingStatus !== "cancelled" &&
        deliveryDay >= todayStart &&
        deliveryDay <= todayEnd
      );
    });

    // Sort by delivery status: pending first, then dispatched, then delivered
    const statusOrder: Record<string, number> = {
      pending: 0,
      dispatched: 1,
      delivered: 2,
      picked_up: 3,
    };
    todayDeliveries.sort(
      (a, b) => (statusOrder[a.deliveryStatus] ?? 0) - (statusOrder[b.deliveryStatus] ?? 0)
    );

    return Promise.all(
      todayDeliveries.map(async (booking) => {
        const user = await ctx.db.get(booking.userId);
        const resolvedItems = await Promise.all(
          booking.items.map(async (item) => {
            const rentalItem = await ctx.db.get(item.rentalItemId);
            return { ...item, name: rentalItem?.name ?? "Unknown" };
          })
        );
        return {
          ...booking,
          items: resolvedItems,
          clientName: user?.fullName ?? "Unknown",
          clientPhone: user?.phone ?? "",
          clientEmail: user?.email ?? "",
        };
      })
    );
  },
});

// Get today's pickups (bookings with pickup scheduled today)
export const getTodayPickups = query({
  args: {},
  handler: async (ctx) => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const todayEnd = todayStart + 24 * 60 * 60 * 1000 - 1;

    const allBookings = await ctx.db.query("bookings").collect();

    // Pickups: bookings whose pickupDate falls today and aren't cancelled
    const todayPickups = allBookings.filter((b) => {
      const pickupDay = startOfDay(b.pickupDate);
      return (
        b.bookingStatus !== "cancelled" &&
        pickupDay >= todayStart &&
        pickupDay <= todayEnd
      );
    });

    // Sort: delivered first (needs pickup), then picked_up
    const statusOrder: Record<string, number> = {
      pending: 0,
      dispatched: 1,
      delivered: 0,
      picked_up: 2,
    };
    todayPickups.sort(
      (a, b) => (statusOrder[a.deliveryStatus] ?? 0) - (statusOrder[b.deliveryStatus] ?? 0)
    );

    return Promise.all(
      todayPickups.map(async (booking) => {
        const user = await ctx.db.get(booking.userId);
        const resolvedItems = await Promise.all(
          booking.items.map(async (item) => {
            const rentalItem = await ctx.db.get(item.rentalItemId);
            return { ...item, name: rentalItem?.name ?? "Unknown" };
          })
        );
        return {
          ...booking,
          items: resolvedItems,
          clientName: user?.fullName ?? "Unknown",
          clientPhone: user?.phone ?? "",
          clientEmail: user?.email ?? "",
        };
      })
    );
  },
});

// ============ ADMIN CALENDAR ============

// Get all bookings for calendar display (date range)
export const getAllBookingsForCalendar = query({
  args: {
    startDate: v.number(),
    endDate: v.number(),
  },
  handler: async (ctx, args) => {
    const allBookings = await ctx.db.query("bookings").collect();

    // Filter to bookings that overlap the requested range
    const overlapping = allBookings.filter((b) =>
      dateRangesOverlap(b.startDate, b.endDate, args.startDate, args.endDate)
    );

    return Promise.all(
      overlapping.map(async (booking) => {
        const user = await ctx.db.get(booking.userId);
        const resolvedItems = await Promise.all(
          booking.items.map(async (item) => {
            const rentalItem = await ctx.db.get(item.rentalItemId);
            return { ...item, name: rentalItem?.name ?? "Unknown" };
          })
        );
        return {
          _id: booking._id,
          bookingType: booking.bookingType,
          bookingStatus: booking.bookingStatus,
          deliveryStatus: booking.deliveryStatus,
          includesVenue: booking.includesVenue,
          startDate: booking.startDate,
          endDate: booking.endDate,
          numberOfDays: booking.numberOfDays,
          totalAmount: booking.totalAmount,
          items: resolvedItems,
          clientName: user?.fullName ?? "Unknown",
        };
      })
    );
  },
});

// Get detailed date info for admin calendar click
export const getDateDetail = query({
  args: { date: v.number() },
  handler: async (ctx, args) => {
    const queryDate = startOfDay(args.date);

    // Get all bookings overlapping this date
    const allBookings = await ctx.db.query("bookings").collect();
    const dateBookings = allBookings.filter(
      (b) =>
        startOfDay(b.startDate) <= queryDate &&
        startOfDay(b.endDate) >= queryDate
    );

    // Get all rental items for availability
    const rentalItems = await ctx.db
      .query("rentalItems")
      .withIndex("by_isActive", (q) => q.eq("isActive", true))
      .collect();

    // Active (non-cancelled) bookings for availability calculation
    const activeBookings = dateBookings.filter((b) => b.bookingStatus !== "cancelled");
    const venueBooked = activeBookings.some((b) => b.includesVenue);

    const bookedQuantities: Record<string, number> = {};
    for (const booking of activeBookings) {
      for (const item of booking.items) {
        bookedQuantities[item.rentalItemId] =
          (bookedQuantities[item.rentalItemId] || 0) + item.quantity;
      }
    }

    const itemAvailability = rentalItems.map((item) => {
      const booked = bookedQuantities[item._id] || 0;
      let effectiveStock = item.totalStock;
      if (venueBooked && item.category === "karaoke") {
        effectiveStock = Math.max(0, effectiveStock - 1);
      }
      return {
        name: item.name,
        category: item.category,
        totalStock: item.totalStock,
        booked,
        available: Math.max(0, effectiveStock - booked),
      };
    });

    // Resolve bookings with client info
    const resolvedBookings = await Promise.all(
      dateBookings.map(async (booking) => {
        const user = await ctx.db.get(booking.userId);
        const resolvedItems = await Promise.all(
          booking.items.map(async (item) => {
            const rentalItem = await ctx.db.get(item.rentalItemId);
            return { ...item, name: rentalItem?.name ?? "Unknown" };
          })
        );
        return {
          _id: booking._id,
          bookingType: booking.bookingType,
          bookingStatus: booking.bookingStatus,
          deliveryStatus: booking.deliveryStatus,
          includesVenue: booking.includesVenue,
          startDate: booking.startDate,
          endDate: booking.endDate,
          numberOfDays: booking.numberOfDays,
          totalAmount: booking.totalAmount,
          items: resolvedItems,
          clientName: user?.fullName ?? "Unknown",
        };
      })
    );

    return {
      date: queryDate,
      venueBooked,
      bookings: resolvedBookings,
      itemAvailability,
    };
  },
});

// Get delivery history with optional date filter
export const getDeliveryHistory = query({
  args: {
    deliveryStatus: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("dispatched"),
        v.literal("delivered"),
        v.literal("picked_up")
      )
    ),
  },
  handler: async (ctx, args) => {
    let bookings = await ctx.db.query("bookings").collect();

    // Exclude cancelled
    bookings = bookings.filter((b) => b.bookingStatus !== "cancelled");

    if (args.deliveryStatus) {
      bookings = bookings.filter((b) => b.deliveryStatus === args.deliveryStatus);
    }

    // Sort by start date, newest first
    bookings.sort((a, b) => b.startDate - a.startDate);

    // Limit to most recent 50
    bookings = bookings.slice(0, 50);

    return Promise.all(
      bookings.map(async (booking) => {
        const user = await ctx.db.get(booking.userId);
        const resolvedItems = await Promise.all(
          booking.items.map(async (item) => {
            const rentalItem = await ctx.db.get(item.rentalItemId);
            return { ...item, name: rentalItem?.name ?? "Unknown" };
          })
        );
        return {
          ...booking,
          items: resolvedItems,
          clientName: user?.fullName ?? "Unknown",
          clientPhone: user?.phone ?? "",
          clientEmail: user?.email ?? "",
        };
      })
    );
  },
});
