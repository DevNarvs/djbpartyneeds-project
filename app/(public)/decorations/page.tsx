"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { DecorationGrid } from "@/components/decorations/decoration-grid";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DecorationCategory } from "@/types";

const categories: { value: DecorationCategory | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "birthday", label: "Birthday" },
  { value: "wedding", label: "Wedding" },
  { value: "corporate", label: "Corporate" },
  { value: "kids", label: "Kids Party" },
  { value: "holiday", label: "Holiday" },
  { value: "custom", label: "Custom" },
];

export default function DecorationsPage() {
  const [selectedCategory, setSelectedCategory] = useState<DecorationCategory | "all">("all");

  const decorations = useQuery(api.decorations.listDecorations, {
    category: selectedCategory === "all" ? undefined : selectedCategory,
  });

  const activeDecorations = decorations?.filter((d) => d.isActive);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 rounded-xl bg-muted/30 p-6">
        <h1 className="text-3xl font-bold">Decoration Packages</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Add a special touch to your event with our decoration packages.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <Button
            key={cat.value}
            variant={selectedCategory === cat.value ? "default" : "ghost"}
            size="sm"
            className={selectedCategory === cat.value ? "bg-primary/10 text-primary hover:bg-primary/20" : "text-muted-foreground hover:text-foreground"}
            onClick={() => setSelectedCategory(cat.value)}
          >
            {cat.label}
          </Button>
        ))}
      </div>

      {activeDecorations === undefined ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-video w-full rounded-lg" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          ))}
        </div>
      ) : (
        <DecorationGrid decorations={activeDecorations} />
      )}
    </div>
  );
}
