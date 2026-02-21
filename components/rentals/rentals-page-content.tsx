"use client";

import { useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ItemGrid } from "@/components/rentals/item-grid";
import { CategoryFilter } from "@/components/rentals/category-filter";
import { SearchBar } from "@/components/rentals/search-bar";
import { Skeleton } from "@/components/ui/skeleton";
import type { RentalCategory } from "@/types";

export function RentalsPageContent() {
  const [selectedCategory, setSelectedCategory] =
    useState<RentalCategory | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const items = useQuery(api.rentalItems.list, {
    category: selectedCategory ?? undefined,
    activeOnly: true,
  });

  const filteredItems = useMemo(() => {
    if (!items) return [];
    if (!searchTerm.trim()) return items;

    const term = searchTerm.toLowerCase();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term)
    );
  }, [items, searchTerm]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 rounded-xl bg-muted/30 p-6">
        <h1 className="text-3xl font-bold">Rental Items</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Browse our karaoke equipment, tables, chairs, tent, and more. All
          items are delivered at 8:00 AM and picked up at 8:00 AM the next day.
        </p>
      </div>

      <div className="mb-6 space-y-4">
        <SearchBar value={searchTerm} onChange={setSearchTerm} />
        <CategoryFilter
          selected={selectedCategory}
          onChange={setSelectedCategory}
        />
      </div>

      {items === undefined ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[4/3] w-full rounded-lg" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-6 w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <ItemGrid items={filteredItems} />
      )}
    </div>
  );
}
