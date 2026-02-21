"use client";

import { use } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { ItemDetail } from "@/components/rentals/item-detail";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function RentalItemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const item = useQuery(api.rentalItems.getById, {
    id: id as Id<"rentalItems">,
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href="/rentals">
        <Button variant="ghost" size="sm" className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Rentals
        </Button>
      </Link>

      {item === undefined ? (
        <div className="grid gap-8 md:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-1 w-full" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      ) : item === null ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-lg font-medium text-muted-foreground">
            Item not found
          </p>
          <Link href="/rentals" className="mt-4">
            <Button>Browse Rentals</Button>
          </Link>
        </div>
      ) : (
        <ItemDetail
          id={item._id}
          name={item.name}
          description={item.description}
          category={item.category}
          images={item.imageUrls}
          pricePerDay={item.pricePerDay}
          totalStock={item.totalStock}
          specifications={item.specifications}
          isActive={item.isActive}
        />
      )}
    </div>
  );
}
