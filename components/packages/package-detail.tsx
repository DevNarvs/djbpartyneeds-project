"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { RENTAL_CATEGORY_LABELS, PLACEHOLDER_IMAGE } from "@/lib/constants";
import type { RentalCategory } from "@/types";

interface ResolvedItem {
  rentalItemId: string;
  quantity: number;
  name: string;
  category: string;
  pricePerDay: number;
}

interface ResolvedDecoration {
  _id: string;
  name: string;
  description: string;
  price: number;
  includedItems: string[];
}

interface PackageDetailProps {
  name: string;
  description: string;
  images: string[];
  packagePrice: number;
  includesVenue: boolean;
  resolvedItems: ResolvedItem[];
  decoration: ResolvedDecoration | null;
}

export function PackageDetail({
  name,
  description,
  images,
  packagePrice,
  includesVenue,
  resolvedItems,
  decoration,
}: PackageDetailProps) {
  const imageUrl = images.length > 0 ? images[0] : PLACEHOLDER_IMAGE;

  // Calculate individual pricing for comparison
  const itemsTotal = resolvedItems.reduce(
    (sum, item) => sum + item.pricePerDay * item.quantity,
    0
  );
  const decorationPrice = decoration?.price ?? 0;
  const individualTotal = itemsTotal + decorationPrice;
  const savings = individualTotal > packagePrice ? individualTotal - packagePrice : 0;

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted">
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-cover"
          />
        </div>
        {images.length > 1 && (
          <div className="grid grid-cols-4 gap-2">
            {images.slice(1, 5).map((img, i) => (
              <div
                key={i}
                className="aspect-square overflow-hidden rounded-md bg-muted"
              >
                <img
                  src={img}
                  alt={`${name} ${i + 2}`}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">{name}</h1>
          <p className="mt-2 text-muted-foreground">{description}</p>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-primary">
              &#8369;{packagePrice.toLocaleString()}
            </span>
            <span className="text-muted-foreground">/day</span>
          </div>
          {savings > 0 && (
            <p className="mt-1 text-sm text-green-600">
              Save &#8369;{savings.toLocaleString()} compared to individual pricing
            </p>
          )}
        </div>

        {includesVenue && (
          <Badge variant="default" className="text-sm">
            Includes Venue
          </Badge>
        )}

        <Separator />

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">What&apos;s Included</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {resolvedItems.map((item, index) => (
              <div
                key={index}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium">
                    {item.quantity}x {item.name}
                  </span>
                  <Badge variant="outline" className="text-xs">
                    {RENTAL_CATEGORY_LABELS[item.category as RentalCategory] ??
                      item.category}
                  </Badge>
                </div>
                <span className="text-muted-foreground">
                  &#8369;{(item.pricePerDay * item.quantity).toLocaleString()}/day
                </span>
              </div>
            ))}
            {decoration && (
              <>
                <Separator />
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{decoration.name}</span>
                  <span className="text-muted-foreground">
                    &#8369;{decoration.price.toLocaleString()}
                  </span>
                </div>
                {decoration.includedItems.length > 0 && (
                  <ul className="ml-4 space-y-1">
                    {decoration.includedItems.map((di, i) => (
                      <li
                        key={i}
                        className="text-xs text-muted-foreground flex items-center gap-1.5"
                      >
                        <span className="h-1 w-1 rounded-full bg-primary shrink-0" />
                        {di}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
