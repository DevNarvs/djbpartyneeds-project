"use client";

import { PackageCard } from "./package-card";
import { Doc } from "@/convex/_generated/dataModel";

interface PackageGridProps {
  packages: (Doc<"packages"> & { imageUrls: string[] })[];
}

export function PackageGrid({ packages }: PackageGridProps) {
  if (packages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-lg font-medium text-muted-foreground">
          No packages available
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Check back later for party packages.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {packages.map((pkg) => (
        <PackageCard key={pkg._id} pkg={pkg} />
      ))}
    </div>
  );
}
