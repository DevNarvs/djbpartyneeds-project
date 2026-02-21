"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

export function CtaSection() {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="py-20 sm:py-28">
      <div className="container mx-auto px-4">
        <div
          ref={ref}
          className="gradient-border-animated relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-[oklch(0.45_0.22_250)] to-[oklch(0.35_0.2_258)] px-6 py-20 text-center sm:px-12 sm:py-24"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? "translateY(0) scale(1)" : "translateY(24px) scale(0.98)",
            transition: "opacity 0.8s ease, transform 0.8s ease",
          }}
        >
          {/* Dot pattern overlay */}
          <div className="absolute inset-0 dot-pattern opacity-30" />

          {/* Glow effects */}
          <div className="absolute -top-32 -right-32 h-64 w-64 rounded-full bg-white/[0.08] animate-pulse-glow" />
          <div className="absolute -bottom-32 -left-32 h-64 w-64 rounded-full bg-white/[0.08] animate-pulse-glow [animation-delay:2s]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-white/[0.04] blur-[80px]" />

          {/* Content */}
          <div className="relative z-10">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/20 backdrop-blur-sm px-4 py-1.5 text-sm text-white/90">
              <Sparkles className="h-4 w-4" />
              Book in minutes
            </div>

            <h2 className="font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Ready to Plan Your Party?
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-white/80 text-lg leading-relaxed">
              Browse our rental items, check availability, and book in minutes.
              We handle the delivery so you can focus on the fun.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Link href="/rentals">
                <Button
                  size="lg"
                  variant="secondary"
                  className="w-full sm:w-auto text-base px-8 btn-shimmer shadow-lg active:scale-[0.98] transition-transform"
                >
                  Start Browsing
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/packages">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto text-base px-8 border-white/25 text-white hover:bg-white/10 hover:text-white hover:shadow-md active:scale-[0.98] transition-transform"
                >
                  View Packages
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
