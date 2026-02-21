import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ============ QUERIES ============

export const getSetting = query({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("settings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .first();
  },
});

export const getSettings = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("settings").collect();
  },
});

// ============ MUTATIONS ============

export const updateSetting = mutation({
  args: {
    sessionToken: v.string(),
    key: v.string(),
    value: v.string(),
  },
  handler: async (ctx, args) => {
    // Verify admin
    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();

    if (!user || user.role !== "admin") {
      throw new Error("Unauthorized: Admin access required");
    }

    const existing = await ctx.db
      .query("settings")
      .withIndex("by_key", (q) => q.eq("key", args.key))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        value: args.value,
        updatedAt: Date.now(),
      });
      return existing._id;
    }

    // Create if it does not exist
    const id = await ctx.db.insert("settings", {
      key: args.key,
      value: args.value,
      updatedAt: Date.now(),
    });
    return id;
  },
});

export const initializeSettings = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("settings").first();
    if (existing) {
      return { message: "Settings already initialized" };
    }

    const now = Date.now();
    const defaults = [
      { key: "deliveryFee", value: "500" },
      { key: "businessName", value: "DJB Party Needs" },
      { key: "businessAddress", value: "" },
      { key: "businessPhone", value: "" },
      { key: "businessEmail", value: "" },
      { key: "defaultRentalHours", value: "24" },
    ];

    for (const setting of defaults) {
      await ctx.db.insert("settings", {
        ...setting,
        updatedAt: now,
      });
    }

    return { message: "Settings initialized successfully" };
  },
});
