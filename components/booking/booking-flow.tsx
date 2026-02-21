"use client";

import { useBooking } from "@/hooks/use-booking";
import { StepTypeSelect } from "./step-type-select";
import { StepItemSelect } from "./step-item-select";
import { StepDateSelect } from "./step-date-select";
import { StepDecorations } from "./step-decorations";
import { StepDelivery } from "./step-delivery";
import { StepPromo } from "./step-promo";
import { StepReview } from "./step-review";
import { StepPayment } from "./step-payment";
import { StepConfirmation } from "./step-confirmation";
import { BookingSummary } from "./booking-summary";

const STEP_LABELS = [
  "Type",
  "Items",
  "Dates",
  "Decor",
  "Delivery",
  "Promo",
  "Review",
  "Payment",
  "Done",
];

export function BookingFlow() {
  const { cart } = useBooking();

  const renderStep = () => {
    switch (cart.step) {
      case 1:
        return <StepTypeSelect />;
      case 2:
        return <StepItemSelect />;
      case 3:
        return <StepDateSelect />;
      case 4:
        return <StepDecorations />;
      case 5:
        return <StepDelivery />;
      case 6:
        return <StepPromo />;
      case 7:
        return <StepReview />;
      case 8:
        return <StepPayment />;
      case 9:
        return <StepConfirmation />;
      default:
        return <StepTypeSelect />;
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        {/* Step indicator */}
        {cart.step < 9 && (
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {STEP_LABELS.map((label, idx) => {
                const stepNum = idx + 1;
                const isActive = stepNum === cart.step;
                const isComplete = stepNum < cart.step;
                return (
                  <div
                    key={label}
                    className="flex flex-col items-center gap-1"
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-all duration-300 ${
                        isActive
                          ? "bg-gradient-to-br from-primary to-[oklch(0.55_0.18_250)] text-primary-foreground shadow-lg shadow-primary/30"
                          : isComplete
                            ? "bg-primary/80 text-primary-foreground"
                            : "bg-muted text-muted-foreground border border-border/80"
                      }`}
                    >
                      {isComplete ? "\u2713" : stepNum}
                    </div>
                    <span
                      className={`hidden text-xs sm:block ${
                        isActive
                          ? "font-medium text-primary"
                          : "text-muted-foreground"
                      }`}
                    >
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
            {/* Progress bar */}
            <div className="mt-3 h-1 w-full rounded-full bg-primary/5">
              <div
                className="h-1 rounded-full bg-gradient-to-r from-primary to-[oklch(0.55_0.18_250)] shadow-sm shadow-primary/20 transition-all duration-300"
                style={{
                  width: `${((cart.step - 1) / (STEP_LABELS.length - 1)) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        {renderStep()}
      </div>

      {/* Sidebar summary - show from step 2 onwards, hide on confirmation */}
      {cart.step > 1 && cart.step < 9 && (
        <div className="lg:col-span-1">
          <BookingSummary />
        </div>
      )}
    </div>
  );
}
