import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ============ QUERIES ============

export const listDecorations = query({
  args: {
    category: v.optional(
      v.union(
        v.literal("birthday"),
        v.literal("wedding"),
        v.literal("corporate"),
        v.literal("kids"),
        v.literal("holiday"),
        v.literal("custom")
      )
    ),
  },
  handler: async (ctx, args) => {
    let decorations;
    if (args.category) {
      decorations = await ctx.db
        .query("decorations")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .collect();
    } else {
      decorations = await ctx.db.query("decorations").collect();
    }
    return Promise.all(
      decorations.map(async (d) => {
        const imageUrls = (
          await Promise.all(
            d.images.map((id) => ctx.storage.getUrl(id as never))
          )
        ).filter((u): u is string => u !== null);
        return { ...d, imageUrls };
      })
    );
  },
});

export const getDecoration = query({
  args: { id: v.id("decorations") },
  handler: async (ctx, args) => {
    const d = await ctx.db.get(args.id);
    if (!d) return null;
    const imageUrls = (
      await Promise.all(
        d.images.map((id) => ctx.storage.getUrl(id as never))
      )
    ).filter((u): u is string => u !== null);
    return { ...d, imageUrls };
  },
});

// ============ MUTATIONS ============

export const createDecoration = mutation({
  args: {
    sessionToken: v.string(),
    name: v.string(),
    description: v.string(),
    category: v.union(
      v.literal("birthday"),
      v.literal("wedding"),
      v.literal("corporate"),
      v.literal("kids"),
      v.literal("holiday"),
      v.literal("custom")
    ),
    images: v.array(v.string()),
    price: v.number(),
    includedItems: v.array(v.string()),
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

    const now = Date.now();
    const decorationId = await ctx.db.insert("decorations", {
      name: args.name,
      description: args.description,
      category: args.category,
      images: args.images,
      price: args.price,
      includedItems: args.includedItems,
      isActive: args.isActive,
      createdAt: now,
      updatedAt: now,
    });

    return decorationId;
  },
});

export const updateDecoration = mutation({
  args: {
    sessionToken: v.string(),
    id: v.id("decorations"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    category: v.optional(
      v.union(
        v.literal("birthday"),
        v.literal("wedding"),
        v.literal("corporate"),
        v.literal("kids"),
        v.literal("holiday"),
        v.literal("custom")
      )
    ),
    images: v.optional(v.array(v.string())),
    price: v.optional(v.number()),
    includedItems: v.optional(v.array(v.string())),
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
      throw new Error("Decoration not found");
    }

    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    if (args.name !== undefined) updates.name = args.name;
    if (args.description !== undefined) updates.description = args.description;
    if (args.category !== undefined) updates.category = args.category;
    if (args.images !== undefined) updates.images = args.images;
    if (args.price !== undefined) updates.price = args.price;
    if (args.includedItems !== undefined) updates.includedItems = args.includedItems;
    if (args.isActive !== undefined) updates.isActive = args.isActive;

    await ctx.db.patch(args.id, updates);
    return args.id;
  },
});

export const deleteDecoration = mutation({
  args: {
    sessionToken: v.string(),
    id: v.id("decorations"),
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
      throw new Error("Decoration not found");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});
