"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { PLACEHOLDER_IMAGE } from "@/lib/constants";
import { useSpotlight } from "@/hooks/use-spotlight";
import { Doc } from "@/convex/_generated/dataModel";
import { Check, MapPin, ArrowRight } from "lucide-react";

interface PackageCardProps {
  pkg: Doc<"packages"> & { imageUrls: string[] };
}

export function PackageCard({ pkg }: PackageCardProps) {
  const { onMouseMove } = useSpotlight();
  const imageUrl = pkg.imageUrls.length > 0 ? pkg.imageUrls[0] : PLACEHOLDER_IMAGE;

  // Resolve the package to get item names
  const resolved = useQuery(api.packages.getPackage, { id: pkg._id });

  // Calculate savings
  const itemsTotal = resolved?.resolvedItems?.reduce(
    (sum, item) => sum + item.pricePerDay * item.quantity,
    0
  ) ?? 0;
  const decorationPrice = resolved?.decoration?.price ?? 0;
  const individualTotal = itemsTotal + decorationPrice;
  const savings = individualTotal > pkg.packagePrice ? individualTotal - pkg.packagePrice : 0;

  return (
    <Link href={`/packages/${pkg._id}`} className="block h-full">
      <div
        className="group relative h-full card-spotlight overflow-hidden rounded-2xl border border-border/60 bg-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/[0.06] hover:border-primary/20 flex flex-col"
        onMouseMove={onMouseMove}
      >
        {/* Image header */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={pkg.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          {/* Gradient for readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

          {/* Includes Venue badge */}
          {pkg.includesVenue && (
            <div className="absolute top-3 right-3 z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/90 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white shadow-lg shadow-primary/30 border border-white/20">
                <MapPin className="h-3 w-3" />
                Includes Venue
              </span>
            </div>
          )}

          {/* Price overlay on image */}
          <div className="absolute bottom-3 left-4 z-10">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-white drop-shadow-lg">
                &#8369;{pkg.packagePrice.toLocaleString()}
              </span>
              <span className="text-sm text-white/80">/day</span>
            </div>
            {savings > 0 && (
              <p className="mt-0.5 text-xs font-medium text-emerald-300 drop-shadow">
                Save &#8369;{savings.toLocaleString()} vs individual
              </p>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-4 space-y-3">
          <div>
            <h3 className="font-semibold text-base leading-snug text-foreground group-hover:text-primary transition-colors duration-200">
              {pkg.name}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {pkg.description}
            </p>
          </div>

          {/* What's included checklist */}
          {resolved?.resolvedItems && resolved.resolvedItems.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-border/50">
              {resolved.resolvedItems.slice(0, 4).map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                  <span className="line-clamp-1">
                    {item.quantity}x {item.name}
                  </span>
                </div>
              ))}
              {resolved.resolvedItems.length > 4 && (
                <p className="text-xs text-muted-foreground pl-5">
                  +{resolved.resolvedItems.length - 4} more items
                </p>
              )}
              {resolved.decoration && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 shrink-0 text-primary/70" />
                  <span className="line-clamp-1">{resolved.decoration.name}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* CTA footer */}
        <div className="px-4 pb-4">
          <div className="flex items-center justify-between rounded-xl bg-primary/[0.04] border border-primary/10 px-3.5 py-2.5 group-hover:bg-primary/[0.07] transition-colors duration-200">
            <span className="text-sm font-medium text-primary">View Package</span>
            <ArrowRight className="h-4 w-4 text-primary transition-transform duration-200 group-hover:translate-x-1" />
          </div>
        </div>
      </div>
    </Link>
  );
}
