/**
 * Pricing calculation logic for the booking system.
 * All prices are in PHP (Philippine Peso).
 */

export interface BookingItem {
  rentalItemId: string;
  quantity: number;
  pricePerDay: number;
}

export interface BookingDecoration {
  decorationId: string;
  price: number;
}

export interface PricingInput {
  bookingType: "equipment" | "venue" | "package";
  items: BookingItem[];
  numberOfDays: number;
  includesVenue: boolean;
  venuePricePerDay?: number;
  decorations: BookingDecoration[];
  deliveryFee: number;
  packagePrice?: number;
  discountAmount?: number;
}

export interface PricingBreakdown {
  itemsSubtotal: number;
  venueSubtotal: number;
  decorationsSubtotal: number;
  packageSubtotal: number;
  deliveryFee: number;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
}

export function calculatePricing(input: PricingInput): PricingBreakdown {
  let itemsSubtotal = 0;
  let venueSubtotal = 0;
  let decorationsSubtotal = 0;
  let packageSubtotal = 0;

  if (input.bookingType === "package" && input.packagePrice) {
    // Package base price x days
    packageSubtotal = input.packagePrice * input.numberOfDays;

    // Extra items beyond the package
    for (const item of input.items) {
      itemsSubtotal += item.pricePerDay * item.quantity * input.numberOfDays;
    }
  } else {
    // Equipment or venue booking: sum of item prices
    for (const item of input.items) {
      itemsSubtotal += item.pricePerDay * item.quantity * input.numberOfDays;
    }
  }

  // Venue pricing (includes 1 karaoke)
  if (input.includesVenue && input.venuePricePerDay) {
    venueSubtotal = input.venuePricePerDay * input.numberOfDays;
  }

  // Decoration prices (flat, not multiplied by days)
  for (const decoration of input.decorations) {
    decorationsSubtotal += decoration.price;
  }

  const subtotal =
    itemsSubtotal + venueSubtotal + decorationsSubtotal + packageSubtotal;
  const discountAmount = input.discountAmount ?? 0;
  const totalAmount = Math.max(
    0,
    subtotal + input.deliveryFee - discountAmount
  );

  return {
    itemsSubtotal,
    venueSubtotal,
    decorationsSubtotal,
    packageSubtotal,
    deliveryFee: input.deliveryFee,
    subtotal,
    discountAmount,
    totalAmount,
  };
}

/**
 * Calculate delivery time: always 8:00 AM on start date
 */
export function getDeliveryTime(startDate: Date): Date {
  const delivery = new Date(startDate);
  delivery.setHours(8, 0, 0, 0);
  return delivery;
}

/**
 * Calculate pickup time: 8:00 AM the day after end date
 */
export function getPickupTime(endDate: Date): Date {
  const pickup = new Date(endDate);
  pickup.setDate(pickup.getDate() + 1);
  pickup.setHours(8, 0, 0, 0);
  return pickup;
}

/**
 * Calculate number of days between two dates (inclusive)
 */
export function calculateNumberOfDays(start: Date, end: Date): number {
  const startDay = new Date(start);
  startDay.setHours(0, 0, 0, 0);
  const endDay = new Date(end);
  endDay.setHours(0, 0, 0, 0);
  const diffMs = endDay.getTime() - startDay.getTime();
  return Math.max(1, Math.round(diffMs / (24 * 60 * 60 * 1000)) + 1);
}

/**
 * Format price in Philippine Peso
 */
export function formatPrice(amount: number): string {
  return `\u20B1${amount.toLocaleString()}`;
}
