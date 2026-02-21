import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Music, Sparkles, Star } from "lucide-react";

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-noise">
      {/* Structural grid overlay */}
      <div className="absolute inset-0 bg-grid opacity-[0.035]" />

      {/* Radial gradient background effects */}
      <div className="absolute top-[-30%] left-1/2 -translate-x-1/2 h-[700px] w-[900px] rounded-full bg-primary/[0.08] blur-[150px]" />
      <div className="absolute bottom-[-20%] left-[-10%] h-[500px] w-[500px] rounded-full bg-accent/[0.1] blur-[120px] animate-float" />
      <div className="absolute top-[10%] right-[-5%] h-[400px] w-[400px] rounded-full bg-primary/[0.05] blur-[100px] animate-float [animation-delay:3s]" />
      <div className="absolute bottom-[10%] right-[20%] h-[300px] w-[300px] rounded-full bg-accent/[0.06] blur-[100px] animate-float [animation-delay:5s]" />

      {/* Dot pattern overlay */}
      <div className="absolute inset-0 dot-pattern" />

      {/* Content */}
      <div className="container mx-auto px-4 py-24 sm:py-32 lg:py-40 relative z-10">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/10 glass px-5 py-2 text-sm text-muted-foreground btn-shimmer shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Sparkles className="h-4 w-4 text-accent" />
            Your party, our passion
          </div>

          <h1 className="font-serif text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
            Make Every{" "}
            <span className="bg-gradient-to-r from-primary via-[oklch(0.55_0.18_250)] to-accent bg-clip-text text-transparent">
              Celebration
            </span>{" "}
            Unforgettable
          </h1>

          <p className="mx-auto mt-8 max-w-2xl text-lg text-muted-foreground leading-relaxed sm:text-xl animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
            Rent karaoke equipment, tables, chairs, tents, and book our
            indoor venue &mdash; all delivered to your doorstep at 8 AM. Complete
            party packages with decorations available.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">
            <Link href="/rentals">
              <Button
                size="lg"
                className="w-full sm:w-auto text-base px-8 btn-shimmer shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/35 transition-all active:scale-[0.98] transition-transform"
              >
                <Music className="mr-2 h-5 w-5" />
                Browse Rentals
              </Button>
            </Link>
            <Link href="/venue">
              <Button
                size="lg"
                variant="outline"
                className="w-full sm:w-auto text-base px-8 hover:shadow-md transition-all active:scale-[0.98] transition-transform"
              >
                Book Venue
              </Button>
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-8 flex items-center justify-center gap-1.5 animate-in fade-in duration-700 delay-700">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className="h-4 w-4 fill-amber-400 text-amber-400"
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground/80 ml-1.5">
              Trusted by 500+ happy clients
            </span>
          </div>

          <p className="mt-4 text-sm text-muted-foreground/70 animate-in fade-in duration-700 delay-700">
            Free delivery at 8:00 AM &mdash; Pickup at 8:00 AM next day
          </p>
        </div>
      </div>
    </section>
  );
}
