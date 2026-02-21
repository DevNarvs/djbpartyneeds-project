import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ============ QUERIES ============

export const listPromotions = query({
  args: {},
  handler: async (ctx) => {
    const promotions = await ctx.db.query("promotions").collect();
    // Sort newest first
    promotions.sort((a, b) => b.createdAt - a.createdAt);
    return promotions;
  },
});

export const validatePromoCode = query({
  args: {
    code: v.string(),
    orderAmount: v.number(),
    bookingType: v.union(
      v.literal("equipment"),
      v.literal("venue"),
      v.literal("package")
    ),
  },
  handler: async (ctx, args) => {
    const promo = await ctx.db
      .query("promotions")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .first();

    if (!promo) {
      return { valid: false, error: "Invalid promo code" };
    }

    if (!promo.isActive) {
      return { valid: false, error: "This promo code is no longer active" };
    }

    const now = Date.now();
    if (now < promo.startDate) {
      return { valid: false, error: "This promo code is not yet valid" };
    }
    if (now > promo.endDate) {
      return { valid: false, error: "This promo code has expired" };
    }

    if (promo.currentUses >= promo.maxUses) {
      return { valid: false, error: "This promo code has reached its usage limit" };
    }

    if (promo.minOrderAmount && args.orderAmount < promo.minOrderAmount) {
      return {
        valid: false,
        error: `Minimum order amount of ₱${promo.minOrderAmount.toLocaleString()} required`,
      };
    }

    // Check applicability
    if (promo.applicableTo !== "all") {
      const typeMap: Record<string, string> = {
        equipment: "equipment",
        venue: "venue",
        packages: "package",
        decorations: "equipment", // decorations can be added to any booking
      };
      if (
        promo.applicableTo !== "decorations" &&
        typeMap[promo.applicableTo] !== args.bookingType
      ) {
        return {
          valid: false,
          error: `This promo code is only valid for ${promo.applicableTo} bookings`,
        };
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (promo.type === "percentage") {
      discountAmount = Math.round((args.orderAmount * promo.value) / 100);
    } else {
      discountAmount = Math.min(promo.value, args.orderAmount);
    }

    return {
      valid: true,
      discountAmount,
      type: promo.type,
      value: promo.value,
      description:
        promo.type === "percentage"
          ? `${promo.value}% off`
          : `₱${promo.value.toLocaleString()} off`,
    };
  },
});

// ============ MUTATIONS ============

export const applyPromoCode = mutation({
  args: {
    code: v.string(),
  },
  handler: async (ctx, args) => {
    const promo = await ctx.db
      .query("promotions")
      .withIndex("by_code", (q) => q.eq("code", args.code.toUpperCase()))
      .first();

    if (!promo) {
      throw new Error("Invalid promo code");
    }

    await ctx.db.patch(promo._id, {
      currentUses: promo.currentUses + 1,
    });

    return { success: true };
  },
});

export const createPromotion = mutation({
  args: {
    sessionToken: v.string(),
    code: v.string(),
    type: v.union(v.literal("percentage"), v.literal("fixed")),
    value: v.number(),
    minOrderAmount: v.optional(v.number()),
    maxUses: v.number(),
    applicableTo: v.union(
      v.literal("all"),
      v.literal("equipment"),
      v.literal("venue"),
      v.literal("decorations"),
      v.literal("packages")
    ),
    startDate: v.number(),
    endDate: v.number(),
    isActive: v.boolean(),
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

    // Check for duplicate code
    const existing = await ctx.db
      .query("promotions")
      .withIndex("by_code", (q) =>
        q.eq("code", args.code.toUpperCase())
      )
      .first();

    if (existing) {
      throw new Error("A promotion with this code already exists");
    }

    const { sessionToken: _, ...data } = args;
    return await ctx.db.insert("promotions", {
      ...data,
      code: data.code.toUpperCase(),
      currentUses: 0,
      createdAt: Date.now(),
    });
  },
});

export const updatePromotion = mutation({
  args: {
    sessionToken: v.string(),
    id: v.id("promotions"),
    code: v.optional(v.string()),
    type: v.optional(v.union(v.literal("percentage"), v.literal("fixed"))),
    value: v.optional(v.number()),
    minOrderAmount: v.optional(v.number()),
    maxUses: v.optional(v.number()),
    applicableTo: v.optional(
      v.union(
        v.literal("all"),
        v.literal("equipment"),
        v.literal("venue"),
        v.literal("decorations"),
        v.literal("packages")
      )
    ),
    startDate: v.optional(v.number()),
    endDate: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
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

    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("Promotion not found");
    }

    const { id, sessionToken: _, ...updates } = args;
    const cleanUpdates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        cleanUpdates[key] = key === "code" ? (value as string).toUpperCase() : value;
      }
    }

    await ctx.db.patch(id, cleanUpdates);
    return id;
  },
});

export const deletePromotion = mutation({
  args: {
    sessionToken: v.string(),
    id: v.id("promotions"),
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

    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("Promotion not found");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});
