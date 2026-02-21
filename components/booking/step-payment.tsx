"use client";

import { useState } from "react";
import { useBooking } from "@/hooks/use-booking";
import { useAuth } from "@/hooks/use-auth";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { calculatePricing, formatPrice, getPickupTime } from "@/lib/pricing";
import { paymentMethods } from "@/lib/payment";
import { toast } from "sonner";
import { QrCode, Building2, Banknote, Loader2, Info, Copy, Check } from "lucide-react";
import type { PaymentMethod } from "@/types";

export function StepPayment() {
  const { cart, setPaymentMethod, nextStep, prevStep } = useBooking();
  const { sessionToken } = useAuth();
  const createBooking = useMutation(api.bookings.createBooking);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Load InstaPay details from admin settings
  const bankNameSetting = useQuery(api.settings.getSetting, { key: "instapayBankName" });
  const accountNameSetting = useQuery(api.settings.getSetting, { key: "instapayAccountName" });
  const accountNumberSetting = useQuery(api.settings.getSetting, { key: "instapayAccountNumber" });

  // Load QRPH QR code from admin settings (stored as Convex storage ID)
  const qrphStorageIdSetting = useQuery(api.settings.getSetting, { key: "qrphStorageId" });
  const qrphImageUrl = useQuery(
    api.storage.getUrl,
    qrphStorageIdSetting?.value ? { storageId: qrphStorageIdSetting.value } : "skip"
  );

  const instapayDetails = {
    bankName: bankNameSetting?.value || "BDO Unibank",
    accountName: accountNameSetting?.value || "DJB Party Needs",
    accountNumber: accountNumberSetting?.value || "0012 3456 7890",
  };

  const pricing = calculatePricing({
    bookingType: cart.bookingType ?? "equipment",
    items: cart.items.map((i) => ({
      rentalItemId: i.rentalItemId,
      quantity: i.quantity,
      pricePerDay: i.pricePerDay,
    })),
    numberOfDays: cart.numberOfDays,
    includesVenue: cart.includesVenue,
    venuePricePerDay: cart.venuePricePerDay ?? undefined,
    decorations: cart.decorations.map((d) => ({
      decorationId: d.decorationId,
      price: d.price,
    })),
    deliveryFee: cart.deliveryFee,
    packagePrice: cart.packagePrice ?? undefined,
    discountAmount: cart.discountAmount,
  });

  const handleSelect = (method: PaymentMethod) => {
    setPaymentMethod(method);
  };

  const handleCopy = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const handleConfirm = async () => {
    if (!sessionToken || !cart.paymentMethod || !cart.startDate || !cart.endDate) return;

    setIsSubmitting(true);
    try {
      const pickupDate = getPickupTime(cart.endDate);

      await createBooking({
        sessionToken,
        bookingType: cart.bookingType ?? "equipment",
        packageId: cart.packageId ? (cart.packageId as never) : undefined,
        items: cart.items.map((i) => ({
          rentalItemId: i.rentalItemId as never,
          quantity: i.quantity,
          pricePerDayAtBooking: i.pricePerDay,
        })),
        includesVenue: cart.includesVenue,
        venuePricePerDayAtBooking: cart.venuePricePerDay ?? undefined,
        decorations: cart.decorations.map((d) => ({
          decorationId: d.decorationId as never,
          priceAtBooking: d.price,
        })),
        startDate: cart.startDate.getTime(),
        endDate: cart.endDate.getTime(),
        numberOfDays: cart.numberOfDays,
        pickupDate: pickupDate.getTime(),
        deliveryAddress: cart.deliveryAddress,
        deliveryNotes: cart.deliveryNotes || undefined,
        paymentMethod: cart.paymentMethod,
        promoCode: cart.promoCode || undefined,
        discountAmount: pricing.discountAmount,
        deliveryFee: pricing.deliveryFee,
        subtotal: pricing.subtotal,
        totalAmount: pricing.totalAmount,
        specialRequests: cart.specialRequests || undefined,
      });

      toast.success("Booking created successfully!");
      nextStep();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create booking";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight">Payment Method</h2>
      <p className="mb-6 text-muted-foreground">
        Choose how you&apos;d like to pay. Total:{" "}
        <span className="font-bold text-primary">
          {formatPrice(pricing.totalAmount)}
        </span>
      </p>

      <div className="grid max-w-lg gap-4">
        {/* QRPH Option */}
        <Card
          className={`elevated elevated-hover rounded-2xl cursor-pointer transition-all duration-300 ${
            cart.paymentMethod === "qrph"
              ? "ring-2 ring-primary bg-primary/5"
              : ""
          }`}
          onClick={() => handleSelect("qrph")}
        >
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <QrCode className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">{paymentMethods.qrph.label}</h3>
              <p className="text-sm text-muted-foreground">
                {paymentMethods.qrph.description}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* QRPH Details */}
        {cart.paymentMethod === "qrph" && (
          <div className="space-y-3 elevated rounded-2xl border border-border bg-muted/20 p-4">
            <div className="flex items-start gap-2 text-sm text-blue-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Open your banking or e-wallet app, scan the QR code below, and
                send exactly{" "}
                <span className="font-bold">
                  {formatPrice(pricing.totalAmount)}
                </span>
                . After paying, you will upload a screenshot of your payment
                confirmation on the next step.
              </p>
            </div>
            {qrphImageUrl ? (
              <div className="flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrphImageUrl}
                  alt="QRPH QR Code"
                  className="h-64 w-64 rounded-lg border border-border object-contain"
                />
              </div>
            ) : (
              <div className="flex h-64 w-64 mx-auto items-center justify-center rounded-lg border border-border bg-muted/30">
                <p className="text-center text-sm text-muted-foreground px-4">
                  QR code not yet configured. Please contact the admin or choose
                  another payment method.
                </p>
              </div>
            )}
          </div>
        )}

        {/* InstaPay Option */}
        <Card
          className={`elevated elevated-hover rounded-2xl cursor-pointer transition-all duration-300 ${
            cart.paymentMethod === "instapay"
              ? "ring-2 ring-primary bg-primary/5"
              : ""
          }`}
          onClick={() => handleSelect("instapay")}
        >
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">
                {paymentMethods.instapay.label}
              </h3>
              <p className="text-sm text-muted-foreground">
                {paymentMethods.instapay.description}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* InstaPay Details */}
        {cart.paymentMethod === "instapay" && (
          <div className="space-y-3 elevated rounded-2xl border border-border bg-muted/20 p-4">
            <div className="flex items-start gap-2 text-sm text-blue-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Transfer exactly{" "}
                <span className="font-bold">
                  {formatPrice(pricing.totalAmount)}
                </span>{" "}
                using InstaPay to the account below. After paying, you will
                upload a screenshot of your payment confirmation on the next
                step.
              </p>
            </div>
            <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-4">
              <DetailRow
                label="Bank"
                value={instapayDetails.bankName}
                onCopy={() => handleCopy(instapayDetails.bankName, "bank")}
                copied={copiedField === "bank"}
              />
              <DetailRow
                label="Account Name"
                value={instapayDetails.accountName}
                onCopy={() =>
                  handleCopy(instapayDetails.accountName, "name")
                }
                copied={copiedField === "name"}
              />
              <DetailRow
                label="Account Number"
                value={instapayDetails.accountNumber}
                onCopy={() =>
                  handleCopy(instapayDetails.accountNumber, "number")
                }
                copied={copiedField === "number"}
              />
              <DetailRow
                label="Amount"
                value={formatPrice(pricing.totalAmount)}
                onCopy={() =>
                  handleCopy(pricing.totalAmount.toString(), "amount")
                }
                copied={copiedField === "amount"}
              />
            </div>
          </div>
        )}

        {/* Pay Later Option */}
        <Card
          className={`elevated elevated-hover rounded-2xl cursor-pointer transition-all duration-300 ${
            cart.paymentMethod === "pay_later"
              ? "ring-2 ring-primary bg-primary/5"
              : ""
          }`}
          onClick={() => handleSelect("pay_later")}
        >
          <CardContent className="flex items-center gap-4 p-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <Banknote className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">
                {paymentMethods.pay_later.label}
              </h3>
              <p className="text-sm text-muted-foreground">
                {paymentMethods.pay_later.description}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={prevStep} disabled={isSubmitting}>
          Back
        </Button>
        <Button
          onClick={handleConfirm}
          disabled={!cart.paymentMethod || isSubmitting}
          size="lg"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating Booking...
            </>
          ) : (
            "Confirm Booking"
          )}
        </Button>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  onCopy,
  copied,
}: {
  label: string;
  value: string;
  onCopy: () => void;
  copied: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 shrink-0"
        onClick={(e) => {
          e.stopPropagation();
          onCopy();
        }}
      >
        {copied ? (
          <Check className="h-4 w-4 text-green-600" />
        ) : (
          <Copy className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}
