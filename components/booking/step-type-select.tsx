"use client";

import { useBooking } from "@/hooks/use-booking";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Music, Building2, Package } from "lucide-react";
import type { BookingType } from "@/types";

const BOOKING_TYPES: {
  type: BookingType;
  label: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    type: "equipment",
    label: "Equipment Rental",
    description:
      "Rent karaoke units, tables, chairs, tent - any combination delivered to your location.",
    icon: <Music className="h-8 w-8" />,
  },
  {
    type: "venue",
    label: "Venue Booking",
    description:
      "Book our indoor function hall (includes 1 karaoke unit). Add extra items and decorations.",
    icon: <Building2 className="h-8 w-8" />,
  },
  {
    type: "package",
    label: "Package Booking",
    description:
      "Choose from our pre-made party packages with bundled items at special prices.",
    icon: <Package className="h-8 w-8" />,
  },
];

export function StepTypeSelect() {
  const { cart, setBookingType, nextStep } = useBooking();

  const handleSelect = (type: BookingType) => {
    setBookingType(type);
    nextStep();
  };

  return (
    <div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight">Choose Booking Type</h2>
      <p className="mb-6 text-muted-foreground">
        Select how you&apos;d like to book with DJB Party Needs
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        {BOOKING_TYPES.map(({ type, label, description, icon }) => (
          <Card
            key={type}
            className={`card-spotlight elevated elevated-hover rounded-2xl cursor-pointer transition-all duration-300 ${
              cart.bookingType === type
                ? "ring-2 ring-primary bg-primary/5 elevated"
                : ""
            }`}
            onClick={() => handleSelect(type)}
          >
            <CardHeader className="pb-3">
              <div className="mb-2 text-primary">{icon}</div>
              <CardTitle className="text-lg">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
