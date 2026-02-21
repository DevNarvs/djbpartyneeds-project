// Client role types
export type UserRole = "client" | "admin";

// Rental item categories
export type RentalCategory =
  | "karaoke"
  | "table_small"
  | "table_large"
  | "chair"
  | "tent";

// Decoration categories
export type DecorationCategory =
  | "birthday"
  | "wedding"
  | "corporate"
  | "kids"
  | "holiday"
  | "custom";

// Booking types
export type BookingType = "equipment" | "venue" | "package";

// Booking status
export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "cancelled";

// Payment method
export type PaymentMethod = "qrph" | "instapay" | "pay_later";

// Payment status
export type PaymentStatus = "pending" | "paid" | "refunded";

// Delivery status
export type DeliveryStatus =
  | "pending"
  | "dispatched"
  | "delivered"
  | "picked_up";

// Promotion types
export type PromotionType = "percentage" | "fixed";

// Promotion applicability
export type PromotionApplicableTo =
  | "all"
  | "equipment"
  | "venue"
  | "decorations"
  | "packages";
