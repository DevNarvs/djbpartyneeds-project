"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PackageGrid } from "@/components/packages/package-grid";
import { Skeleton } from "@/components/ui/skeleton";

export default function PackagesPage() {
  const packages = useQuery(api.packages.listPackages, { activeOnly: true });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 rounded-xl bg-muted/30 p-6">
        <h1 className="text-3xl font-bold">Party Packages</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Choose from our curated party packages for a hassle-free celebration.
          All packages can be customized with additional items.
        </p>
      </div>

      {packages === undefined ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[4/3] w-full rounded-lg" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/4" />
            </div>
          ))}
        </div>
      ) : (
        <PackageGrid packages={packages} />
      )}
    </div>
  );
}
