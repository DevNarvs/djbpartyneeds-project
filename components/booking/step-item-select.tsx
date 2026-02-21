"use client";

import { useBooking } from "@/hooks/use-booking";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { RENTAL_CATEGORY_LABELS } from "@/lib/constants";
import { Minus, Plus, Check } from "lucide-react";
import type { RentalCategory } from "@/types";

export function StepItemSelect() {
  const { cart, addItem, removeItem, updateItemQuantity, setVenue, setPackage, nextStep, prevStep } =
    useBooking();

  const rentalItems = useQuery(api.rentalItems.list, { activeOnly: true });
  const venue = useQuery(api.venue.getVenue);
  const packages = useQuery(api.packages.listPackages, { activeOnly: true });

  const isItemInCart = (id: string) =>
    cart.items.some((i) => i.rentalItemId === id);

  const getCartQuantity = (id: string) =>
    cart.items.find((i) => i.rentalItemId === id)?.quantity ?? 0;

  const handleToggleItem = (item: {
    _id: string;
    name: string;
    category: RentalCategory;
    pricePerDay: number;
    totalStock: number;
  }) => {
    if (isItemInCart(item._id)) {
      removeItem(item._id);
    } else {
      addItem({
        rentalItemId: item._id,
        name: item.name,
        category: item.category,
        quantity: 1,
        pricePerDay: item.pricePerDay,
        maxStock: item.totalStock,
      });
    }
  };

  const canProceed = () => {
    if (cart.bookingType === "venue") return cart.includesVenue;
    if (cart.bookingType === "package") return !!cart.packageId;
    return cart.items.length > 0;
  };

  // Package selection view
  if (cart.bookingType === "package") {
    return (
      <div>
        <h2 className="mb-2 text-2xl font-bold tracking-tight">Select a Package</h2>
        <p className="mb-6 text-muted-foreground">
          Choose a pre-made party package. You can add extra items later.
        </p>
        {packages === undefined ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <p className="py-8 text-center text-muted-foreground">
            No packages available at the moment.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {packages.map((pkg) => (
              <Card
                key={pkg._id}
                className={`elevated elevated-hover rounded-2xl cursor-pointer transition-all duration-300 ${
                  cart.packageId === pkg._id
                    ? "ring-2 ring-primary bg-primary/[0.03]"
                    : ""
                }`}
                onClick={() =>
                  setPackage(pkg._id, pkg.name, pkg.packagePrice)
                }
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{pkg.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                        {pkg.description}
                      </p>
                    </div>
                    {cart.packageId === pkg._id && (
                      <Check className="h-5 w-5 shrink-0 text-primary" />
                    )}
                  </div>
                  <div className="mt-3">
                    <span className="text-lg font-bold text-primary">
                      &#8369;{pkg.packagePrice.toLocaleString()}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      / day
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-8 flex justify-between">
          <Button variant="outline" onClick={prevStep}>
            Back
          </Button>
          <Button onClick={nextStep} disabled={!canProceed()}>
            Continue
          </Button>
        </div>
      </div>
    );
  }

  // Equipment / Venue item selection
  return (
    <div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight">
        {cart.bookingType === "venue"
          ? "Venue + Add Extra Items"
          : "Select Rental Items"}
      </h2>
      <p className="mb-6 text-muted-foreground">
        {cart.bookingType === "venue"
          ? "Your venue booking includes 1 karaoke unit. Add any extra items you need."
          : "Pick the items and quantities you need for your event."}
      </p>

      {/* Venue card (for venue bookings) */}
      {cart.bookingType === "venue" && venue && (
        <Card className="mb-6 elevated rounded-2xl ring-2 ring-primary bg-primary/[0.03]">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <Badge className="mb-1">Venue (included)</Badge>
                <h3 className="font-semibold">{venue.name}</h3>
                <p className="text-sm text-muted-foreground">
                  Includes 1 karaoke unit, capacity: {venue.capacity} guests
                </p>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-primary">
                  &#8369;{venue.pricePerDay.toLocaleString()}
                </span>
                <span className="text-sm text-muted-foreground"> / day</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rental items grid */}
      {rentalItems === undefined ? (
        <div className="grid gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {rentalItems.map((item) => {
            const inCart = isItemInCart(item._id);
            const qty = getCartQuantity(item._id);
            return (
              <Card
                key={item._id}
                className={`elevated rounded-2xl transition-all duration-300 ${inCart ? "ring-2 ring-primary bg-primary/[0.03]" : "hover:border-primary/15"}`}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-primary/5 border border-border">
                    <img
                      src={
                        item.imageUrls.length > 0
                          ? item.imageUrls[0]
                          : "/placeholder-item.svg"
                      }
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{item.name}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {RENTAL_CATEGORY_LABELS[item.category as RentalCategory]}
                      </Badge>
                    </div>
                    <p className="text-sm text-primary font-medium">
                      &#8369;{item.pricePerDay.toLocaleString()} / day
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.totalStock} available
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {inCart ? (
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 rounded-lg border-border hover:bg-primary/5"
                          onClick={() =>
                            qty <= 1
                              ? removeItem(item._id)
                              : updateItemQuantity(item._id, qty - 1)
                          }
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center text-sm font-medium">
                          {qty}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-8 w-8 rounded-lg border-border hover:bg-primary/5"
                          onClick={() =>
                            updateItemQuantity(item._id, qty + 1)
                          }
                          disabled={qty >= item.totalStock}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleItem(item)}
                      >
                        Add
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={prevStep}>
          Back
        </Button>
        <Button onClick={nextStep} disabled={!canProceed()}>
          Continue
        </Button>
      </div>
    </div>
  );
}
