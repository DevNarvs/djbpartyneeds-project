"use client";

import { DecorationCard } from "./decoration-card";
import { Doc } from "@/convex/_generated/dataModel";

interface DecorationGridProps {
  decorations: (Doc<"decorations"> & { imageUrls: string[] })[];
}

export function DecorationGrid({ decorations }: DecorationGridProps) {
  if (decorations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-lg font-medium text-muted-foreground">
          No decorations available
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          Check back later for decoration packages.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {decorations.map((decoration) => (
        <DecorationCard key={decoration._id} decoration={decoration} />
      ))}
    </div>
  );
}
