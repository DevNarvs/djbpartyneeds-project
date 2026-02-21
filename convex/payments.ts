import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ============ QUERIES ============

export const getPaymentByBooking = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("payments")
      .withIndex("by_bookingId", (q) => q.eq("bookingId", args.bookingId))
      .first();
  },
});

export const listPaymentsByBooking = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("payments")
      .withIndex("by_bookingId", (q) => q.eq("bookingId", args.bookingId))
      .collect();
  },
});

// Get payment with proof image URL resolved
export const getPaymentWithProof = query({
  args: { bookingId: v.id("bookings") },
  handler: async (ctx, args) => {
    const payment = await ctx.db
      .query("payments")
      .withIndex("by_bookingId", (q) => q.eq("bookingId", args.bookingId))
      .first();

    if (!payment) return null;

    let proofUrl: string | null = null;
    if (payment.proofStorageId) {
      proofUrl = await ctx.storage.getUrl(payment.proofStorageId as never);
    }

    return { ...payment, proofUrl };
  },
});

// ============ MUTATIONS ============

// Client uploads payment proof after paying via QRPH or InstaPay
export const uploadPaymentProof = mutation({
  args: {
    sessionToken: v.string(),
    bookingId: v.id("bookings"),
    proofStorageId: v.string(),
  },
  handler: async (ctx, args) => {
    // Verify user
    const user = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();
    if (!user) {
      throw new Error("Unauthorized");
    }

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");
    if (booking.userId !== user._id) {
      throw new Error("Unauthorized: Not your booking");
    }

    if (booking.paymentMethod === "pay_later") {
      throw new Error("Pay later bookings do not require proof upload");
    }

    const now = Date.now();

    // Check for existing payment record
    const existingPayment = await ctx.db
      .query("payments")
      .withIndex("by_bookingId", (q) => q.eq("bookingId", args.bookingId))
      .first();

    if (existingPayment) {
      // Update existing record with new proof
      await ctx.db.patch(existingPayment._id, {
        proofStorageId: args.proofStorageId,
        proofUploadedAt: now,
        status: "pending",
        rejectionReason: undefined,
      });
      return existingPayment._id;
    }

    // Create new payment record
    const paymentId = await ctx.db.insert("payments", {
      bookingId: args.bookingId,
      userId: user._id,
      amount: booking.totalAmount,
      method: booking.paymentMethod === "qrph" ? "qrph" : "instapay",
      status: "pending",
      proofStorageId: args.proofStorageId,
      proofUploadedAt: now,
      createdAt: now,
    });

    return paymentId;
  },
});

// Admin verifies payment proof
export const verifyPayment = mutation({
  args: {
    sessionToken: v.string(),
    bookingId: v.id("bookings"),
  },
  handler: async (ctx, args) => {
    // Verify admin
    const admin = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();
    if (!admin || admin.role !== "admin") {
      throw new Error("Unauthorized: Admin access required");
    }

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");

    const payment = await ctx.db
      .query("payments")
      .withIndex("by_bookingId", (q) => q.eq("bookingId", args.bookingId))
      .first();

    if (!payment) throw new Error("No payment record found");
    if (!payment.proofStorageId) {
      throw new Error("No payment proof uploaded yet");
    }

    const now = Date.now();

    // Update payment to verified
    await ctx.db.patch(payment._id, {
      status: "verified",
      verifiedAt: now,
      verifiedBy: admin._id,
      paidAt: now,
    });

    // Update booking payment status to paid
    await ctx.db.patch(args.bookingId, {
      paymentStatus: "paid",
      updatedAt: now,
    });

    return { success: true };
  },
});

// Admin rejects payment proof (e.g., blurry screenshot, wrong amount)
export const rejectPayment = mutation({
  args: {
    sessionToken: v.string(),
    bookingId: v.id("bookings"),
    reason: v.string(),
  },
  handler: async (ctx, args) => {
    // Verify admin
    const admin = await ctx.db
      .query("users")
      .withIndex("by_sessionToken", (q) =>
        q.eq("sessionToken", args.sessionToken)
      )
      .first();
    if (!admin || admin.role !== "admin") {
      throw new Error("Unauthorized: Admin access required");
    }

    const payment = await ctx.db
      .query("payments")
      .withIndex("by_bookingId", (q) => q.eq("bookingId", args.bookingId))
      .first();

    if (!payment) throw new Error("No payment record found");

    await ctx.db.patch(payment._id, {
      status: "rejected",
      rejectionReason: args.reason,
    });

    return { success: true };
  },
});

// Admin: mark a pay-later booking as paid (cash received)
export const markAsPaid = mutation({
  args: {
    sessionToken: v.string(),
    bookingId: v.id("bookings"),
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

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");

    if (booking.paymentStatus === "paid") {
      throw new Error("Booking is already paid");
    }

    // Check for existing payment record
    const existingPayment = await ctx.db
      .query("payments")
      .withIndex("by_bookingId", (q) => q.eq("bookingId", args.bookingId))
      .first();

    const now = Date.now();

    if (existingPayment) {
      await ctx.db.patch(existingPayment._id, {
        status: "verified",
        paidAt: now,
        verifiedAt: now,
        verifiedBy: user._id,
      });
    } else {
      // Create a new cash payment record
      await ctx.db.insert("payments", {
        bookingId: args.bookingId,
        userId: booking.userId,
        amount: booking.totalAmount,
        method: "cash",
        status: "verified",
        paidAt: now,
        verifiedAt: now,
        verifiedBy: user._id,
        createdAt: now,
      });
    }

    // Update booking payment status
    await ctx.db.patch(args.bookingId, {
      paymentStatus: "paid",
      updatedAt: now,
    });

    return { success: true };
  },
});
