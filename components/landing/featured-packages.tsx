"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { PackageCard } from "@/components/packages/package-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

export function FeaturedPackages() {
  const packages = useQuery(api.packages.listPackages, { activeOnly: true });
  const { ref, isVisible } = useScrollAnimation();

  const featured = packages?.slice(0, 3);

  return (
    <section className="relative py-20 sm:py-28 bg-muted/40">
      {/* Background accent glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[400px] w-[600px] rounded-full bg-primary/[0.03] blur-[120px]" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Popular Packages
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Pre-made party bundles at discounted prices. Customize by adding
            more items during booking.
          </p>
        </div>

        <div ref={ref} className="mt-14">
          {featured === undefined ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
              ))}
            </div>
          ) : featured && featured.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((pkg, index) => (
                <div
                  key={pkg._id}
                  className="elevated elevated-hover rounded-2xl"
                  style={{
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? "translateY(0)" : "translateY(24px)",
                    transition: `opacity 0.6s ease ${index * 100}ms, transform 0.6s ease ${index * 100}ms`,
                  }}
                >
                  <PackageCard pkg={pkg} />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground">
              Packages coming soon!
            </p>
          )}
        </div>

        {featured && featured.length > 0 && (
          <div className="mt-10 text-center">
            <Link href="/packages">
              <Button variant="outline" size="lg" className="elevated active:scale-[0.98] transition-transform">
                View All Packages
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
