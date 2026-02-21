"use client";

import { Search, CalendarCheck, Truck, PartyPopper } from "lucide-react";
import { useScrollAnimation } from "@/hooks/use-scroll-animation";

const steps = [
  {
    icon: Search,
    step: "1",
    title: "Browse",
    description: "Explore our rental items, venue, decorations, and party packages.",
  },
  {
    icon: CalendarCheck,
    step: "2",
    title: "Book",
    description: "Select your dates, pick items, add decorations, and confirm your reservation.",
  },
  {
    icon: Truck,
    step: "3",
    title: "We Deliver at 8 AM",
    description: "Our team delivers and sets up everything at your location on the morning of your event.",
  },
  {
    icon: PartyPopper,
    step: "4",
    title: "Enjoy Your Party",
    description: "Have an amazing celebration! We pick everything up at 8 AM the next day.",
  },
];

export function HowItWorks() {
  const { ref, isVisible } = useScrollAnimation();

  return (
    <section className="relative py-20 sm:py-28 bg-noise">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How It Works</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Four simple steps to your perfect party.
          </p>
        </div>

        <div ref={ref} className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item, index) => (
            <div
              key={item.step}
              className="relative text-center group"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? "translateY(0)" : "translateY(24px)",
                transition: `opacity 0.6s ease ${index * 150}ms, transform 0.6s ease ${index * 150}ms`,
              }}
            >
              {/* Connector line (desktop only) - dashed */}
              {index < steps.length - 1 && (
                <div className="absolute top-10 left-[calc(50%+2.5rem)] hidden h-px w-[calc(100%-5rem)] border-dashed border-t border-primary/20 lg:block" />
              )}

              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl elevated bg-primary/10 border border-primary/10 transition-all duration-300 group-hover:bg-primary/15 group-hover:border-primary/20 group-hover:shadow-lg group-hover:shadow-primary/10 group-hover:scale-105">
                <item.icon className="h-8 w-8 text-primary" />
              </div>
              <div className="mb-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-primary to-[oklch(0.55_0.18_250)] text-xs font-bold text-primary-foreground">
                {item.step}
              </div>
              <h3 className="text-lg font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
