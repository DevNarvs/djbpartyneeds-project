import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    email: v.string(),
    passwordHash: v.string(),
    fullName: v.string(),
    phone: v.string(),
    address: v.string(),
    role: v.union(v.literal("client"), v.literal("admin")),
    sessionToken: v.optional(v.string()),
    sessionExpiresAt: v.optional(v.number()),
    resetToken: v.optional(v.string()),
    resetTokenExpiresAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_email", ["email"])
    .index("by_sessionToken", ["sessionToken"]),

  rentalItems: defineTable({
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
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_category", ["category"])
    .index("by_isActive", ["isActive"]),

  venue: defineTable({
    name: v.string(),
    description: v.string(),
    images: v.array(v.string()),
    capacity: v.number(),
    pricePerDay: v.number(),
    amenities: v.array(v.string()),
    address: v.string(),
    isActive: v.boolean(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }),

  decorations: defineTable({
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
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_category", ["category"])
    .index("by_isActive", ["isActive"]),

  packages: defineTable({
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
    createdAt: v.number(),
    updatedAt: v.number(),
  }),

  bookings: defineTable({
    userId: v.id("users"),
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
    deliveryStatus: v.union(
      v.literal("pending"),
      v.literal("dispatched"),
      v.literal("delivered"),
      v.literal("picked_up")
    ),
    paymentMethod: v.union(v.literal("qrph"), v.literal("instapay"), v.literal("pay_later")),
    paymentStatus: v.union(
      v.literal("pending"),
      v.literal("paid"),
      v.literal("refunded")
    ),
    bookingStatus: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    promoCode: v.optional(v.string()),
    discountAmount: v.number(),
    deliveryFee: v.number(),
    subtotal: v.number(),
    totalAmount: v.number(),
    specialRequests: v.optional(v.string()),
    adminNotes: v.optional(v.string()),
    customDuration: v.optional(v.boolean()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_status", ["bookingStatus"])
    .index("by_startDate", ["startDate"])
    .index("by_bookingType", ["bookingType"]),

  payments: defineTable({
    bookingId: v.id("bookings"),
    userId: v.id("users"),
    amount: v.number(),
    method: v.union(v.literal("qrph"), v.literal("instapay"), v.literal("cash")),
    status: v.union(
      v.literal("pending"),
      v.literal("verified"),
      v.literal("rejected"),
      v.literal("refunded")
    ),
    proofStorageId: v.optional(v.string()),
    proofUploadedAt: v.optional(v.number()),
    verifiedAt: v.optional(v.number()),
    verifiedBy: v.optional(v.id("users")),
    rejectionReason: v.optional(v.string()),
    paidAt: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_bookingId", ["bookingId"]),

  promotions: defineTable({
    code: v.string(),
    type: v.union(v.literal("percentage"), v.literal("fixed")),
    value: v.number(),
    minOrderAmount: v.optional(v.number()),
    maxUses: v.number(),
    currentUses: v.number(),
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
    createdAt: v.number(),
  }).index("by_code", ["code"]),

  settings: defineTable({
    key: v.string(),
    value: v.string(),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),
});
