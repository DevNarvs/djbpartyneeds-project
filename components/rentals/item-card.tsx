"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { RENTAL_CATEGORY_LABELS } from "@/lib/constants";
import { useSpotlight } from "@/hooks/use-spotlight";
import type { RentalCategory } from "@/types";
import { Package } from "lucide-react";

interface ItemCardProps {
  id: string;
  name: string;
  description: string;
  category: RentalCategory;
  images: string[];
  pricePerDay: number;
  totalStock: number;
  isActive: boolean;
}

export function ItemCard({
  id,
  name,
  description,
  category,
  images,
  pricePerDay,
  totalStock,
  isActive,
}: ItemCardProps) {
  const { onMouseMove } = useSpotlight();
  const imageUrl =
    images.length > 0 ? images[0] : "/placeholder-item.svg";

  return (
    <Link href={`/rentals/${id}`} className="block h-full">
      <div
        className="group relative h-full card-spotlight overflow-hidden rounded-xl border border-border/60 bg-card transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-xl hover:shadow-primary/[0.06] hover:border-primary/20"
        onMouseMove={onMouseMove}
      >
        {/* Image */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          {/* Hover gradient reveal */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          {/* Category badge — top left, glass style */}
          <div className="absolute top-3 left-3 z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md px-2.5 py-1 text-xs font-medium text-foreground shadow-sm border border-white/50">
              {RENTAL_CATEGORY_LABELS[category]}
            </span>
          </div>

          {/* Stock indicator — top right */}
          <div className="absolute top-3 right-3 z-10">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/85 backdrop-blur-md px-2 py-1 text-[11px] font-medium text-muted-foreground shadow-sm border border-white/50">
              <Package className="h-3 w-3" />
              {totalStock}
            </span>
          </div>

          {/* Unavailable overlay */}
          {!isActive && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 backdrop-blur-[2px]">
              <Badge variant="destructive" className="text-sm px-4 py-1.5 rounded-full shadow-lg">
                Unavailable
              </Badge>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 space-y-2">
          <h3 className="font-semibold text-[15px] leading-snug text-foreground line-clamp-1 group-hover:text-primary transition-colors duration-200">
            {name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Price — separated with a subtle border */}
        <div className="px-4 pb-4 pt-1 mt-auto">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold tracking-tight text-primary">
              &#8369;{pricePerDay.toLocaleString()}
            </span>
            <span className="text-sm font-normal text-muted-foreground">/day</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
