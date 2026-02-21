import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ============ QUERIES ============

export const getVenue = query({
  args: {},
  handler: async (ctx) => {
    const venue = await ctx.db.query("venue").first();
    if (!venue) return null;
    const imageUrls = (
      await Promise.all(
        venue.images.map((id) => ctx.storage.getUrl(id as never))
      )
    ).filter((u): u is string => u !== null);
    return { ...venue, imageUrls };
  },
});

// ============ MUTATIONS ============

export const updateVenue = mutation({
  args: {
    sessionToken: v.string(),
    name: v.string(),
    description: v.string(),
    images: v.array(v.string()),
    capacity: v.number(),
    pricePerDay: v.number(),
    amenities: v.array(v.string()),
    address: v.string(),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    // Verify admin role
    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();

    if (!user) {
      throw new Error("Not authenticated");
    }

    if (user.sessionExpiresAt && user.sessionExpiresAt < Date.now()) {
      throw new Error("Session expired");
    }

    if (user.role !== "admin") {
      throw new Error("Only admins can update the venue");
    }

    // Get the existing venue document
    const venue = await ctx.db.query("venue").first();

    if (!venue) {
      throw new Error("Venue not found. Please initialize venue first.");
    }

    const now = Date.now();

    await ctx.db.patch(venue._id, {
      name: args.name,
      description: args.description,
      images: args.images,
      capacity: args.capacity,
      pricePerDay: args.pricePerDay,
      amenities: args.amenities,
      address: args.address,
      isActive: args.isActive,
      updatedAt: now,
    });

    return { success: true };
  },
});

export const initializeVenue = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("venue").first();
    if (existing) {
      return { message: "Venue already exists" };
    }

    const now = Date.now();

    await ctx.db.insert("venue", {
      name: "DJB Function Hall",
      description:
        "Our spacious indoor function hall is perfect for birthdays, weddings, corporate events, and celebrations of all kinds. The venue features a modern interior with flexible seating arrangements to accommodate your event needs. Booking includes 1 karaoke unit.",
      images: [],
      capacity: 100,
      pricePerDay: 5000,
      amenities: [
        "Air Conditioning",
        "Sound System",
        "Karaoke (included)",
        "Restroom",
        "Parking",
        "Tables & Chairs (basic setup)",
        "Kitchen Access",
      ],
      address: "DJB Party Needs Function Hall",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    return { message: "Venue initialized successfully" };
  },
});
