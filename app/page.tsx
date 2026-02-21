"use client";

import { Hero } from "@/components/landing/hero";
import { Services } from "@/components/landing/services";
import { FeaturedPackages } from "@/components/landing/featured-packages";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Testimonials } from "@/components/landing/testimonials";
import { CtaSection } from "@/components/landing/cta-section";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Services />
      <FeaturedPackages />
      <HowItWorks />
      <Testimonials />
      <CtaSection />
    </>
  );
}
