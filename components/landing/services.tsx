"use client";

import { Mic, Armchair, Tent, Building2, Palette, Package } from "lucide-react";
import { CardContent } from "@/components/ui/card";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";
import { useSpotlight } from "@/hooks/use-spotlight";

const services = [
  {
    icon: Mic,
    title: "Karaoke Sets",
    description:
      "Complete karaoke sets with wireless microphones, speakers, and screens. Perfect for any celebration.",
  },
  {
    icon: Armchair,
    title: "Tables & Chairs",
    description:
      "Small tables, large tables, and cushioned chairs for events of any size. Up to 90 chairs available.",
  },
  {
    icon: Tent,
    title: "Tent",
    description:
      "Large outdoor tent for shade and weather protection. Ideal for garden parties and outdoor events.",
  },
  {
    icon: Building2,
    title: "Indoor Venue",
    description:
      "Spacious function hall with AC, sound system, and included karaoke. Seats up to 100 guests.",
  },
  {
    icon: Palette,
    title: "Decorations",
    description:
      "Themed decoration packages for birthdays, weddings, corporate events, kids parties, and more.",
  },
  {
    icon: Package,
    title: "Party Packages",
    description:
      "Pre-made party bundles with rental items and decorations at discounted package prices.",
  },
];

export function Services() {
  const { ref, isVisible } = useScrollAnimation();
  const spotlight = useSpotlight();

  return (
    <section className="relative py-20 sm:py-28 bg-noise">
      {/* Subtle section gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.02] to-transparent" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything You Need for Your Party
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            From karaoke equipment to full venue booking, we have you covered.
          </p>
        </div>

        <div ref={ref} className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <div
              key={service.title}
              className="card-spotlight elevated elevated-hover rounded-2xl bg-card border border-border p-6 group transition-all duration-500"
              onMouseMove={spotlight.onMouseMove}
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(24px)",
                transition: `opacity 0.6s ease ${index * 100}ms, transform 0.6s ease ${index * 100}ms`,
              }}
            >
              <CardContent className="p-0">
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-primary group-hover:to-[oklch(0.55_0.18_250)] group-hover:text-primary-foreground group-hover:shadow-lg group-hover:shadow-primary/25">
                  <service.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold">{service.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                  {service.description}
                </p>
              </CardContent>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
