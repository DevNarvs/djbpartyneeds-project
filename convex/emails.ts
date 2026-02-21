import { v } from "convex/values";
import { action, internalAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";

// ============ MOCK EMAIL SENDER ============
// TODO: Replace with Resend integration when ready to wire up

function mockSendEmail(to: string, subject: string, html: string) {
  console.log("========== EMAIL SENT ==========");
  console.log(`To: ${to}`);
  console.log(`Subject: ${subject}`);
  console.log(`HTML length: ${html.length} chars`);
  console.log("================================");
  return { success: true, id: `mock-${Date.now()}` };
}

// ============ BASE SEND EMAIL ACTION ============

export const sendEmail = action({
  args: {
    to: v.string(),
    subject: v.string(),
    html: v.string(),
  },
  handler: async (_, args) => {
    // TODO: Replace with Resend when ready:
    // const { Resend } = await import("resend");
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // const result = await resend.emails.send({
    //   from: process.env.RESEND_FROM_EMAIL || "DJB Party Needs <noreply@djbpartyneeds.com>",
    //   to: args.to,
    //   subject: args.subject,
    //   html: args.html,
    // });
    return mockSendEmail(args.to, args.subject, args.html);
  },
});

// Internal version (callable from cron jobs and other internal actions)
export const sendEmailInternal = internalAction({
  args: {
    to: v.string(),
    subject: v.string(),
    html: v.string(),
  },
  handler: async (_, args) => {
    return mockSendEmail(args.to, args.subject, args.html);
  },
});

// ============ NAMED EMAIL ACTIONS ============

export const sendWelcomeEmail = action({
  args: {
    to: v.string(),
    clientName: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; id: string }> => {
    const { welcomeTemplate } = await import("../lib/email-templates");
    const template = welcomeTemplate(args.clientName);
    return await ctx.runAction(internal.emails.sendEmailInternal, {
      to: args.to,
      subject: template.subject,
      html: template.html,
    });
  },
});

export const sendBookingConfirmation = action({
  args: {
    to: v.string(),
    clientName: v.string(),
    bookingId: v.string(),
    bookingType: v.string(),
    items: v.array(v.object({ name: v.string(), quantity: v.number() })),
    startDate: v.number(),
    endDate: v.number(),
    numberOfDays: v.number(),
    deliveryAddress: v.string(),
    totalAmount: v.number(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; id: string }> => {
    const { bookingConfirmationTemplate } = await import(
      "../lib/email-templates"
    );
    const template = bookingConfirmationTemplate({
      clientName: args.clientName,
      bookingId: args.bookingId,
      bookingType: args.bookingType,
      items: args.items,
      startDate: args.startDate,
      endDate: args.endDate,
      numberOfDays: args.numberOfDays,
      deliveryAddress: args.deliveryAddress,
      totalAmount: args.totalAmount,
    });
    return await ctx.runAction(internal.emails.sendEmailInternal, {
      to: args.to,
      subject: template.subject,
      html: template.html,
    });
  },
});

export const sendBookingApproved = action({
  args: {
    to: v.string(),
    clientName: v.string(),
    startDate: v.number(),
    deliveryAddress: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; id: string }> => {
    const { bookingApprovedTemplate } = await import(
      "../lib/email-templates"
    );
    const template = bookingApprovedTemplate({
      clientName: args.clientName,
      startDate: args.startDate,
      deliveryAddress: args.deliveryAddress,
    });
    return await ctx.runAction(internal.emails.sendEmailInternal, {
      to: args.to,
      subject: template.subject,
      html: template.html,
    });
  },
});

export const sendBookingCancelled = action({
  args: {
    to: v.string(),
    clientName: v.string(),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ success: boolean; id: string }> => {
    const { bookingCancelledTemplate } = await import(
      "../lib/email-templates"
    );
    const template = bookingCancelledTemplate({
      clientName: args.clientName,
      reason: args.reason,
    });
    return await ctx.runAction(internal.emails.sendEmailInternal, {
      to: args.to,
      subject: template.subject,
      html: template.html,
    });
  },
});

export const sendPaymentReceipt = action({
  args: {
    to: v.string(),
    clientName: v.string(),
    amount: v.number(),
    method: v.string(),
    paidAt: v.number(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; id: string }> => {
    const { paymentReceiptTemplate } = await import(
      "../lib/email-templates"
    );
    const template = paymentReceiptTemplate({
      clientName: args.clientName,
      amount: args.amount,
      method: args.method,
      paidAt: args.paidAt,
    });
    return await ctx.runAction(internal.emails.sendEmailInternal, {
      to: args.to,
      subject: template.subject,
      html: template.html,
    });
  },
});

export const sendDeliveryDispatched = action({
  args: {
    to: v.string(),
    clientName: v.string(),
    deliveryAddress: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; id: string }> => {
    const { deliveryDispatchedTemplate } = await import(
      "../lib/email-templates"
    );
    const template = deliveryDispatchedTemplate({
      clientName: args.clientName,
      deliveryAddress: args.deliveryAddress,
    });
    return await ctx.runAction(internal.emails.sendEmailInternal, {
      to: args.to,
      subject: template.subject,
      html: template.html,
    });
  },
});

export const sendBookingReminder = action({
  args: {
    to: v.string(),
    clientName: v.string(),
    startDate: v.number(),
    deliveryAddress: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; id: string }> => {
    const { bookingReminderTemplate } = await import(
      "../lib/email-templates"
    );
    const template = bookingReminderTemplate({
      clientName: args.clientName,
      startDate: args.startDate,
      deliveryAddress: args.deliveryAddress,
    });
    return await ctx.runAction(internal.emails.sendEmailInternal, {
      to: args.to,
      subject: template.subject,
      html: template.html,
    });
  },
});

export const sendPickupReminder = action({
  args: {
    to: v.string(),
    clientName: v.string(),
    pickupDate: v.number(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; id: string }> => {
    const { pickupReminderTemplate } = await import(
      "../lib/email-templates"
    );
    const template = pickupReminderTemplate({
      clientName: args.clientName,
      pickupDate: args.pickupDate,
    });
    return await ctx.runAction(internal.emails.sendEmailInternal, {
      to: args.to,
      subject: template.subject,
      html: template.html,
    });
  },
});

export const sendThankYou = action({
  args: {
    to: v.string(),
    clientName: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; id: string }> => {
    const { thankYouTemplate } = await import("../lib/email-templates");
    const template = thankYouTemplate(args.clientName);
    return await ctx.runAction(internal.emails.sendEmailInternal, {
      to: args.to,
      subject: template.subject,
      html: template.html,
    });
  },
});

export const sendPasswordReset = action({
  args: {
    to: v.string(),
    resetLink: v.string(),
  },
  handler: async (ctx, args): Promise<{ success: boolean; id: string }> => {
    const { passwordResetTemplate } = await import(
      "../lib/email-templates"
    );
    const template = passwordResetTemplate(args.resetLink);
    return await ctx.runAction(internal.emails.sendEmailInternal, {
      to: args.to,
      subject: template.subject,
      html: template.html,
    });
  },
});

// ============ INTERNAL QUERIES FOR CRON JOBS ============

// Get bookings starting tomorrow (for delivery reminders)
export const getBookingsStartingTomorrow = internalQuery({
  args: {},
  handler: async (ctx) => {
    const now = new Date();
    const tomorrow = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1
    );
    const tomorrowStart = tomorrow.getTime();
    const tomorrowEnd = tomorrowStart + 24 * 60 * 60 * 1000 - 1;

    const allBookings = await ctx.db.query("bookings").collect();

    const tomorrowBookings = allBookings.filter((b) => {
      const startDay = new Date(b.startDate);
      startDay.setHours(0, 0, 0, 0);
      const startDayMs = startDay.getTime();
      return (
        b.bookingStatus !== "cancelled" &&
        startDayMs >= tomorrowStart &&
        startDayMs <= tomorrowEnd
      );
    });

    return Promise.all(
      tomorrowBookings.map(async (booking) => {
        const user = await ctx.db.get(booking.userId);
        return {
          bookingId: booking._id,
          clientName: user?.fullName ?? "Client",
          email: user?.email ?? "",
          startDate: booking.startDate,
          deliveryAddress: booking.deliveryAddress,
        };
      })
    );
  },
});

// Get bookings with pickup tomorrow (for pickup reminders)
export const getBookingsWithPickupTomorrow = internalQuery({
  args: {},
  handler: async (ctx) => {
    const now = new Date();
    const tomorrow = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1
    );
    const tomorrowStart = tomorrow.getTime();
    const tomorrowEnd = tomorrowStart + 24 * 60 * 60 * 1000 - 1;

    const allBookings = await ctx.db.query("bookings").collect();

    const pickupBookings = allBookings.filter((b) => {
      const pickupDay = new Date(b.pickupDate);
      pickupDay.setHours(0, 0, 0, 0);
      const pickupDayMs = pickupDay.getTime();
      return (
        b.bookingStatus !== "cancelled" &&
        b.bookingStatus !== "completed" &&
        pickupDayMs >= tomorrowStart &&
        pickupDayMs <= tomorrowEnd
      );
    });

    return Promise.all(
      pickupBookings.map(async (booking) => {
        const user = await ctx.db.get(booking.userId);
        return {
          bookingId: booking._id,
          clientName: user?.fullName ?? "Client",
          email: user?.email ?? "",
          pickupDate: booking.pickupDate,
        };
      })
    );
  },
});

// ============ CRON JOB HANDLERS ============

export const sendDeliveryReminders = internalAction({
  args: {},
  handler: async (ctx) => {
    const bookings = await ctx.runQuery(
      internal.emails.getBookingsStartingTomorrow
    );

    for (const booking of bookings) {
      if (!booking.email) continue;

      const { bookingReminderTemplate } = await import(
        "../lib/email-templates"
      );
      const template = bookingReminderTemplate({
        clientName: booking.clientName,
        startDate: booking.startDate,
        deliveryAddress: booking.deliveryAddress,
      });

      await ctx.runAction(internal.emails.sendEmailInternal, {
        to: booking.email,
        subject: template.subject,
        html: template.html,
      });
    }

    console.log(
      `Sent ${bookings.length} delivery reminder(s) for tomorrow's bookings`
    );
  },
});

export const sendPickupReminders = internalAction({
  args: {},
  handler: async (ctx) => {
    const bookings = await ctx.runQuery(
      internal.emails.getBookingsWithPickupTomorrow
    );

    for (const booking of bookings) {
      if (!booking.email) continue;

      const { pickupReminderTemplate } = await import(
        "../lib/email-templates"
      );
      const template = pickupReminderTemplate({
        clientName: booking.clientName,
        pickupDate: booking.pickupDate,
      });

      await ctx.runAction(internal.emails.sendEmailInternal, {
        to: booking.email,
        subject: template.subject,
        html: template.html,
      });
    }

    console.log(
      `Sent ${bookings.length} pickup reminder(s) for tomorrow's pickups`
    );
  },
});
