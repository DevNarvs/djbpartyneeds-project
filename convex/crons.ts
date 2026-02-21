import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Send delivery reminders daily at 6:00 PM (18:00) for tomorrow's deliveries
crons.daily(
  "send-delivery-reminders",
  { hourUTC: 10, minuteUTC: 0 }, // 10:00 UTC = ~6:00 PM PHT (UTC+8)
  internal.emails.sendDeliveryReminders
);

// Send pickup reminders daily at 6:00 PM (18:00) for tomorrow's pickups
crons.daily(
  "send-pickup-reminders",
  { hourUTC: 10, minuteUTC: 5 }, // Offset by 5 minutes to avoid overlap
  internal.emails.sendPickupReminders
);

export default crons;
