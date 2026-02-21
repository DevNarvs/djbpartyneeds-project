import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ============ QUERIES ============

export const list = query({
  args: {
    category: v.optional(
      v.union(
        v.literal("karaoke"),
        v.literal("table_small"),
        v.literal("table_large"),
        v.literal("chair"),
        v.literal("tent")
      )
    ),
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let items;

    if (args.category) {
      items = await ctx.db
        .query("rentalItems")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .collect();
    } else {
      items = await ctx.db.query("rentalItems").collect();
    }

    if (args.activeOnly !== false) {
      items = items.filter((item) => item.isActive);
    }

    return Promise.all(
      items.map(async (item) => {
        const imageUrls = (
          await Promise.all(
            item.images.map((id) => ctx.storage.getUrl(id as never))
          )
        ).filter((u): u is string => u !== null);
        return { ...item, imageUrls };
      })
    );
  },
});

export const getById = query({
  args: { id: v.id("rentalItems") },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.id);
    if (!item) return null;
    const imageUrls = (
      await Promise.all(
        item.images.map((id) => ctx.storage.getUrl(id as never))
      )
    ).filter((u): u is string => u !== null);
    return { ...item, imageUrls };
  },
});

export const search = query({
  args: { searchTerm: v.string() },
  handler: async (ctx, args) => {
    const term = args.searchTerm.toLowerCase();
    const items = await ctx.db.query("rentalItems").collect();
    const filtered = items.filter(
      (item) =>
        item.isActive &&
        (item.name.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term) ||
          item.category.toLowerCase().includes(term))
    );
    return Promise.all(
      filtered.map(async (item) => {
        const imageUrls = (
          await Promise.all(
            item.images.map((id) => ctx.storage.getUrl(id as never))
          )
        ).filter((u): u is string => u !== null);
        return { ...item, imageUrls };
      })
    );
  },
});

// ============ MUTATIONS (Admin Only) ============

export const create = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    category: v.union(
      v.literal("karaoke"),
      v.literal("table_small"),
      v.literal("table_large"),
      v.literal("chair"),
      v.literal("tent")
    ),
    images: v.array(v.string()),
    pricePerDay: v.number(),
    totalStock: v.number(),
    specifications: v.optional(v.string()),
    sessionToken: v.string(),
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

    const now = Date.now();
    const { sessionToken: _, ...data } = args;
    return await ctx.db.insert("rentalItems", {
      ...data,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("rentalItems"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(
      v.union(
        v.literal("karaoke"),
        v.literal("table_small"),
        v.literal("table_large"),
        v.literal("chair"),
        v.literal("tent")
      )
    ),
    images: v.optional(v.array(v.string())),
    pricePerDay: v.optional(v.number()),
    totalStock: v.optional(v.number()),
    specifications: v.optional(v.string()),
    sessionToken: v.string(),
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

    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("Rental item not found");
    }

    const { id, sessionToken: _, ...updates } = args;
    // Filter out undefined values
    const cleanUpdates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(updates)) {
      if (value !== undefined) {
        cleanUpdates[key] = value;
      }
    }
    cleanUpdates.updatedAt = Date.now();

    await ctx.db.patch(id, cleanUpdates);
    return id;
  },
});

export const remove = mutation({
  args: {
    id: v.id("rentalItems"),
    sessionToken: v.string(),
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

    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error("Rental item not found");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});

export const toggleActive = mutation({
  args: {
    id: v.id("rentalItems"),
    sessionToken: v.string(),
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

    const item = await ctx.db.get(args.id);
    if (!item) {
      throw new Error("Rental item not found");
    }

    await ctx.db.patch(args.id, {
      isActive: !item.isActive,
      updatedAt: Date.now(),
    });

    return { id: args.id, isActive: !item.isActive };
  },
});
