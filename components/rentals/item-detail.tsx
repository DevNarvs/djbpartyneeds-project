"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { RENTAL_CATEGORY_LABELS } from "@/lib/constants";
import type { RentalCategory } from "@/types";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { AvailabilityCalendar } from "@/components/calendar/availability-calendar";
import { StockIndicator } from "@/components/calendar/stock-indicator";
import { startOfDay } from "date-fns";

interface ItemDetailProps {
  id: string;
  name: string;
  description: string;
  category: RentalCategory;
  images: string[];
  pricePerDay: number;
  totalStock: number;
  specifications?: string;
  isActive: boolean;
}

export function ItemDetail({
  id,
  name,
  description,
  category,
  images,
  pricePerDay,
  totalStock,
  specifications,
  isActive,
}: ItemDetailProps) {
  const [currentImage, setCurrentImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const imageList =
    images.length > 0 ? images : ["/placeholder-item.svg"];

  const nextImage = () => {
    setCurrentImage((prev) => (prev + 1) % imageList.length);
  };

  const prevImage = () => {
    setCurrentImage(
      (prev) => (prev - 1 + imageList.length) % imageList.length
    );
  };

  return (
    <div className="grid gap-8 md:grid-cols-2">
      {/* Image Gallery */}
      <div className="space-y-4">
        <div className="relative aspect-square overflow-hidden elevated rounded-2xl bg-muted">
          <img
            src={imageList[currentImage]}
            alt={name}
            className="h-full w-full object-cover"
          />
          {imageList.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow-md hover:bg-background"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow-md hover:bg-background"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
        {imageList.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {imageList.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentImage(idx)}
                className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all duration-300 ${
                  idx === currentImage
                    ? "ring-2 ring-primary ring-offset-2 border-transparent"
                    : "border-border opacity-70 hover:opacity-100 hover:border-primary/20"
                }`}
              >
                <img
                  src={img}
                  alt={`${name} ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="space-y-6">
        <div>
          <Badge variant="secondary" className="mb-2 rounded-full">
            {RENTAL_CATEGORY_LABELS[category]}
          </Badge>
          <h1 className="text-3xl font-bold">{name}</h1>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-bold font-serif text-primary">
              &#8369;{pricePerDay.toLocaleString()}
            </span>
            <span className="text-muted-foreground">/ day</span>
          </div>
        </div>

        <Separator />

        <div>
          <h2 className="mb-2 font-semibold">Description</h2>
          <p className="text-muted-foreground">{description}</p>
        </div>

        {specifications && (
          <div>
            <h2 className="mb-2 font-semibold">Specifications</h2>
            <p className="text-muted-foreground">{specifications}</p>
          </div>
        )}

        <div>
          <h2 className="mb-2 font-semibold">Availability</h2>
          <p className="text-sm text-muted-foreground mb-3">
            <span className="font-medium text-foreground">{totalStock}</span>{" "}
            units total in stock
          </p>
          <AvailabilityCalendar
            mode="item"
            onDateSelect={setSelectedDate}
            selectedDate={selectedDate}
          />
          {selectedDate && (
            <div className="mt-3">
              <StockIndicator
                startDate={startOfDay(selectedDate).getTime()}
                endDate={startOfDay(selectedDate).getTime()}
                itemId={id}
              />
            </div>
          )}
        </div>

        <Separator />

        {/* Quantity Selector */}
        <div>
          <h2 className="mb-3 font-semibold">Quantity</h2>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="w-12 text-center text-lg font-semibold">
              {quantity}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                setQuantity(Math.min(totalStock, quantity + 1))
              }
              disabled={quantity >= totalStock}
            >
              <Plus className="h-4 w-4" />
            </Button>
            <span className="text-sm text-muted-foreground">
              (max {totalStock})
            </span>
          </div>
        </div>

        {/* Total */}
        <div className="elevated rounded-2xl bg-muted/50 border border-border p-4">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">
              {quantity} x &#8369;{pricePerDay.toLocaleString()} / day
            </span>
            <span className="text-xl font-bold text-primary">
              &#8369;{(quantity * pricePerDay).toLocaleString()} / day
            </span>
          </div>
        </div>

        {/* Book Button */}
        <Button
          className="w-full btn-shimmer active:scale-[0.98] transition-transform"
          size="lg"
          disabled={!isActive}
        >
          {isActive ? "Add to Booking" : "Currently Unavailable"}
        </Button>
      </div>
    </div>
  );
}
