"use client";

import { ItemCard } from "./item-card";
import type { RentalCategory } from "@/types";

interface RentalItem {
  _id: string;
  name: string;
  description: string;
  category: RentalCategory;
  images: string[];
  imageUrls: string[];
  pricePerDay: number;
  totalStock: number;
  isActive: boolean;
}

interface ItemGridProps {
  items: RentalItem[];
}

export function ItemGrid({ items }: ItemGridProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-lg font-medium text-muted-foreground">
          No rental items found
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Try adjusting your search or filter criteria
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <ItemCard
          key={item._id}
          id={item._id}
          name={item.name}
          description={item.description}
          category={item.category}
          images={item.imageUrls}
          pricePerDay={item.pricePerDay}
          totalStock={item.totalStock}
          isActive={item.isActive}
        />
      ))}
    </div>
  );
}
