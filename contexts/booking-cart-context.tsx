"use client";

import {
  createContext,
  useCallback,
  useMemo,
  useState,
  ReactNode,
} from "react";
import type {
  BookingType,
  PaymentMethod,
} from "@/types";

// ============ Types ============

export interface CartItem {
  rentalItemId: string;
  name: string;
  category: string;
  quantity: number;
  pricePerDay: number;
  maxStock: number;
}

export interface CartDecoration {
  decorationId: string;
  name: string;
  price: number;
}

export interface BookingCartState {
  step: number;
  bookingType: BookingType | null;
  packageId: string | null;
  packageName: string | null;
  packagePrice: number | null;
  items: CartItem[];
  includesVenue: boolean;
  venuePricePerDay: number | null;
  decorations: CartDecoration[];
  startDate: Date | null;
  endDate: Date | null;
  numberOfDays: number;
  deliveryAddress: string;
  deliveryNotes: string;
  promoCode: string;
  discountAmount: number;
  deliveryFee: number;
  paymentMethod: PaymentMethod | null;
  specialRequests: string;
}

export interface BookingCartContextType {
  cart: BookingCartState;
  setStep: (step: number) => void;
  setBookingType: (type: BookingType) => void;
  setPackage: (id: string, name: string, price: number) => void;
  addItem: (item: CartItem) => void;
  removeItem: (rentalItemId: string) => void;
  updateItemQuantity: (rentalItemId: string, quantity: number) => void;
  setVenue: (include: boolean, pricePerDay?: number) => void;
  addDecoration: (decoration: CartDecoration) => void;
  removeDecoration: (decorationId: string) => void;
  setDates: (start: Date, end: Date, numberOfDays: number) => void;
  setDeliveryAddress: (address: string) => void;
  setDeliveryNotes: (notes: string) => void;
  setPromoCode: (code: string) => void;
  setDiscountAmount: (amount: number) => void;
  setDeliveryFee: (fee: number) => void;
  setPaymentMethod: (method: PaymentMethod) => void;
  setSpecialRequests: (requests: string) => void;
  resetCart: () => void;
  nextStep: () => void;
  prevStep: () => void;
}

const TOTAL_STEPS = 9;

const initialState: BookingCartState = {
  step: 1,
  bookingType: null,
  packageId: null,
  packageName: null,
  packagePrice: null,
  items: [],
  includesVenue: false,
  venuePricePerDay: null,
  decorations: [],
  startDate: null,
  endDate: null,
  numberOfDays: 1,
  deliveryAddress: "",
  deliveryNotes: "",
  promoCode: "",
  discountAmount: 0,
  deliveryFee: 500,
  paymentMethod: null,
  specialRequests: "",
};

export const BookingCartContext = createContext<
  BookingCartContextType | undefined
>(undefined);

export function BookingCartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<BookingCartState>(initialState);

  const setStep = useCallback(
    (step: number) => setCart((prev) => ({ ...prev, step: Math.min(Math.max(1, step), TOTAL_STEPS) })),
    []
  );

  const setBookingType = useCallback(
    (bookingType: BookingType) =>
      setCart((prev) => ({
        ...prev,
        bookingType,
        // Reset items/package when type changes
        items: [],
        packageId: null,
        packageName: null,
        packagePrice: null,
        includesVenue: bookingType === "venue",
      })),
    []
  );

  const setPackage = useCallback(
    (id: string, name: string, price: number) =>
      setCart((prev) => ({
        ...prev,
        packageId: id,
        packageName: name,
        packagePrice: price,
      })),
    []
  );

  const addItem = useCallback(
    (item: CartItem) =>
      setCart((prev) => {
        const existing = prev.items.find(
          (i) => i.rentalItemId === item.rentalItemId
        );
        if (existing) {
          return {
            ...prev,
            items: prev.items.map((i) =>
              i.rentalItemId === item.rentalItemId
                ? { ...i, quantity: Math.min(item.quantity, item.maxStock) }
                : i
            ),
          };
        }
        return { ...prev, items: [...prev.items, item] };
      }),
    []
  );

  const removeItem = useCallback(
    (rentalItemId: string) =>
      setCart((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.rentalItemId !== rentalItemId),
      })),
    []
  );

  const updateItemQuantity = useCallback(
    (rentalItemId: string, quantity: number) =>
      setCart((prev) => ({
        ...prev,
        items: prev.items.map((i) =>
          i.rentalItemId === rentalItemId
            ? { ...i, quantity: Math.max(1, Math.min(quantity, i.maxStock)) }
            : i
        ),
      })),
    []
  );

  const setVenue = useCallback(
    (include: boolean, pricePerDay?: number) =>
      setCart((prev) => ({
        ...prev,
        includesVenue: include,
        venuePricePerDay: pricePerDay ?? prev.venuePricePerDay,
      })),
    []
  );

  const addDecoration = useCallback(
    (decoration: CartDecoration) =>
      setCart((prev) => {
        const exists = prev.decorations.find(
          (d) => d.decorationId === decoration.decorationId
        );
        if (exists) return prev;
        return { ...prev, decorations: [...prev.decorations, decoration] };
      }),
    []
  );

  const removeDecoration = useCallback(
    (decorationId: string) =>
      setCart((prev) => ({
        ...prev,
        decorations: prev.decorations.filter(
          (d) => d.decorationId !== decorationId
        ),
      })),
    []
  );

  const setDates = useCallback(
    (start: Date, end: Date, numberOfDays: number) =>
      setCart((prev) => ({ ...prev, startDate: start, endDate: end, numberOfDays })),
    []
  );

  const setDeliveryAddress = useCallback(
    (deliveryAddress: string) =>
      setCart((prev) => ({ ...prev, deliveryAddress })),
    []
  );

  const setDeliveryNotes = useCallback(
    (deliveryNotes: string) =>
      setCart((prev) => ({ ...prev, deliveryNotes })),
    []
  );

  const setPromoCode = useCallback(
    (promoCode: string) => setCart((prev) => ({ ...prev, promoCode })),
    []
  );

  const setDiscountAmount = useCallback(
    (discountAmount: number) =>
      setCart((prev) => ({ ...prev, discountAmount })),
    []
  );

  const setDeliveryFee = useCallback(
    (deliveryFee: number) =>
      setCart((prev) => ({ ...prev, deliveryFee })),
    []
  );

  const setPaymentMethod = useCallback(
    (paymentMethod: PaymentMethod) =>
      setCart((prev) => ({ ...prev, paymentMethod })),
    []
  );

  const setSpecialRequests = useCallback(
    (specialRequests: string) =>
      setCart((prev) => ({ ...prev, specialRequests })),
    []
  );

  const resetCart = useCallback(() => setCart(initialState), []);

  const nextStep = useCallback(
    () =>
      setCart((prev) => ({
        ...prev,
        step: Math.min(prev.step + 1, TOTAL_STEPS),
      })),
    []
  );

  const prevStep = useCallback(
    () =>
      setCart((prev) => ({
        ...prev,
        step: Math.max(prev.step - 1, 1),
      })),
    []
  );

  const value = useMemo(
    () => ({
      cart,
      setStep,
      setBookingType,
      setPackage,
      addItem,
      removeItem,
      updateItemQuantity,
      setVenue,
      addDecoration,
      removeDecoration,
      setDates,
      setDeliveryAddress,
      setDeliveryNotes,
      setPromoCode,
      setDiscountAmount,
      setDeliveryFee,
      setPaymentMethod,
      setSpecialRequests,
      resetCart,
      nextStep,
      prevStep,
    }),
    [cart, setStep, setBookingType, setPackage, addItem, removeItem, updateItemQuantity, setVenue, addDecoration, removeDecoration, setDates, setDeliveryAddress, setDeliveryNotes, setPromoCode, setDiscountAmount, setDeliveryFee, setPaymentMethod, setSpecialRequests, resetCart, nextStep, prevStep]
  );

  return (
    <BookingCartContext.Provider value={value}>
      {children}
    </BookingCartContext.Provider>
  );
}
