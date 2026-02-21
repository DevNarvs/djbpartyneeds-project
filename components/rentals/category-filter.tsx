"use client";

import { Button } from "@/components/ui/button";
import { RENTAL_CATEGORIES, RENTAL_CATEGORY_LABELS } from "@/lib/constants";
import type { RentalCategory } from "@/types";

interface CategoryFilterProps {
  selected: RentalCategory | null;
  onChange: (category: RentalCategory | null) => void;
}

export function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={selected === null ? "default" : "ghost"}
        size="sm"
        className={selected === null ? "bg-primary/10 text-primary hover:bg-primary/20" : "text-muted-foreground hover:text-foreground"}
        onClick={() => onChange(null)}
      >
        All
      </Button>
      {RENTAL_CATEGORIES.map((category) => (
        <Button
          key={category}
          variant={selected === category ? "default" : "ghost"}
          size="sm"
          className={selected === category ? "bg-primary/10 text-primary hover:bg-primary/20" : "text-muted-foreground hover:text-foreground"}
          onClick={() => onChange(category === selected ? null : category)}
        >
          {RENTAL_CATEGORY_LABELS[category]}
        </Button>
      ))}
    </div>
  );
}
