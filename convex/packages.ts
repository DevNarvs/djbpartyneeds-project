import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ============ QUERIES ============

export const listPackages = query({
  args: {
    activeOnly: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let packages = await ctx.db.query("packages").collect();

    if (args.activeOnly !== false) {
      packages = packages.filter((pkg) => pkg.isActive);
    }

    return Promise.all(
      packages.map(async (pkg) => {
        const imageUrls = (
          await Promise.all(
            pkg.images.map((id) => ctx.storage.getUrl(id as never))
          )
        ).filter((u): u is string => u !== null);
        return { ...pkg, imageUrls };
      })
    );
  },
});

export const getPackage = query({
  args: { id: v.id("packages") },
  handler: async (ctx, args) => {
    const pkg = await ctx.db.get(args.id);
    if (!pkg) return null;

    // Resolve rental item names for display
    const resolvedItems = await Promise.all(
      pkg.items.map(async (item) => {
        const rentalItem = await ctx.db.get(item.rentalItemId);
        return {
          ...item,
          name: rentalItem?.name ?? "Unknown Item",
          category: rentalItem?.category ?? "karaoke",
          pricePerDay: rentalItem?.pricePerDay ?? 0,
        };
      })
    );

    // Resolve decoration if present
    let decoration = null;
    if (pkg.decorationId) {
      decoration = await ctx.db.get(pkg.decorationId);
    }

    const imageUrls = (
      await Promise.all(
        pkg.images.map((id) => ctx.storage.getUrl(id as never))
      )
    ).filter((u): u is string => u !== null);

    return {
      ...pkg,
      imageUrls,
      resolvedItems,
      decoration,
    };
  },
});

// ============ MUTATIONS (Admin Only) ============

export const createPackage = mutation({
  args: {
    sessionToken: v.string(),
    name: v.string(),
    description: v.string(),
    images: v.array(v.string()),
    items: v.array(
      v.object({
        rentalItemId: v.id("rentalItems"),
        quantity: v.number(),
      })
    ),
    decorationId: v.optional(v.id("decorations")),
    includesVenue: v.boolean(),
    packagePrice: v.number(),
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

    // Validate that all referenced rental items exist
    for (const item of args.items) {
      const rentalItem = await ctx.db.get(item.rentalItemId);
      if (!rentalItem) {
        throw new Error(`Rental item not found: ${item.rentalItemId}`);
      }
    }

    // Validate decoration if provided
    if (args.decorationId) {
      const decoration = await ctx.db.get(args.decorationId);
      if (!decoration) {
        throw new Error("Decoration not found");
      }
    }

    const now = Date.now();
    const { sessionToken: _, ...data } = args;
    return await ctx.db.insert("packages", {
      ...data,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const updatePackage = mutation({
  args: {
    sessionToken: v.string(),
    id: v.id("packages"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    images: v.optional(v.array(v.string())),
    items: v.optional(
      v.array(
        v.object({
          rentalItemId: v.id("rentalItems"),
          quantity: v.number(),
        })
      )
    ),
    decorationId: v.optional(v.id("decorations")),
    includesVenue: v.optional(v.boolean()),
    packagePrice: v.optional(v.number()),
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
      throw new Error("Package not found");
    }

    // Validate items if provided
    if (args.items) {
      for (const item of args.items) {
        const rentalItem = await ctx.db.get(item.rentalItemId);
        if (!rentalItem) {
          throw new Error(`Rental item not found: ${item.rentalItemId}`);
        }
      }
    }

    // Validate decoration if provided
    if (args.decorationId) {
      const decoration = await ctx.db.get(args.decorationId);
      if (!decoration) {
        throw new Error("Decoration not found");
      }
    }

    const { id, sessionToken: _, ...updates } = args;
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

export const deletePackage = mutation({
  args: {
    sessionToken: v.string(),
    id: v.id("packages"),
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
      throw new Error("Package not found");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});
