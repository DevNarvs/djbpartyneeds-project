"use client";

import { useBooking } from "@/hooks/use-booking";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Check } from "lucide-react";

export function StepDecorations() {
  const { cart, addDecoration, removeDecoration, nextStep, prevStep } =
    useBooking();

  const decorations = useQuery(api.decorations.listDecorations, {});

  const isSelected = (id: string) =>
    cart.decorations.some((d) => d.decorationId === id);

  const activeDecorations = decorations?.filter((d) => d.isActive) ?? [];

  return (
    <div>
      <h2 className="mb-2 text-2xl font-bold tracking-tight">Add Decorations (Optional)</h2>
      <p className="mb-6 text-muted-foreground">
        Enhance your event with our decoration packages. You can skip this step
        if you don&apos;t need decorations.
      </p>

      {decorations === undefined ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : activeDecorations.length === 0 ? (
        <p className="py-8 text-center text-muted-foreground">
          No decoration packages available at the moment.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {activeDecorations.map((dec) => {
            const selected = isSelected(dec._id);
            return (
              <Card
                key={dec._id}
                className={`elevated elevated-hover rounded-2xl cursor-pointer transition-all duration-300 ${
                  selected
                    ? "ring-2 ring-primary bg-primary/5"
                    : ""
                }`}
                onClick={() =>
                  selected
                    ? removeDecoration(dec._id)
                    : addDecoration({
                        decorationId: dec._id,
                        name: dec.name,
                        price: dec.price,
                      })
                }
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{dec.name}</h3>
                        <Badge variant="secondary" className="text-xs">
                          {dec.category}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                        {dec.description}
                      </p>
                      {dec.includedItems.length > 0 && (
                        <p className="mt-2 text-xs text-muted-foreground">
                          Includes: {dec.includedItems.join(", ")}
                        </p>
                      )}
                    </div>
                    {selected && (
                      <Check className="ml-2 h-5 w-5 shrink-0 text-primary" />
                    )}
                  </div>
                  <div className="mt-3">
                    <span className="text-lg font-bold text-primary">
                      &#8369;{dec.price.toLocaleString()}
                    </span>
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
        <Button onClick={nextStep}>
          {cart.decorations.length > 0 ? "Continue" : "Skip"}
        </Button>
      </div>
    </div>
  );
}
