"use client";

import { useParams } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PackageDetail } from "@/components/packages/package-detail";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

export default function PackageDetailPage() {
  const params = useParams();
  const id = params.id as Id<"packages">;

  const pkg = useQuery(api.packages.getPackage, { id });

  if (pkg === undefined) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="mb-4 h-8 w-32" />
        <div className="grid gap-8 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] w-full rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-8 w-40" />
          </div>
        </div>
      </div>
    );
  }

  if (pkg === null) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <p className="text-lg font-medium text-muted-foreground">
          Package not found
        </p>
        <Link href="/packages">
          <Button variant="outline" className="mt-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Packages
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/packages">
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Packages
        </Button>
      </Link>

      <PackageDetail
        name={pkg.name}
        description={pkg.description}
        images={pkg.imageUrls}
        packagePrice={pkg.packagePrice}
        includesVenue={pkg.includesVenue}
        resolvedItems={pkg.resolvedItems}
        decoration={pkg.decoration}
      />
    </div>
  );
}
