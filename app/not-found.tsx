import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-4 text-center overflow-hidden bg-noise">
      {/* Background glow effects */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute right-1/4 bottom-1/4 h-[300px] w-[300px] rounded-full bg-accent/8 blur-[100px]" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* 404 large text */}
        <p className="mb-4 text-8xl font-bold font-serif tracking-tighter text-primary/20 sm:text-9xl select-none">
          404
        </p>

        {/* Logo badge */}
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/10 bg-primary/5 backdrop-blur-sm text-xl font-bold text-primary shadow-2xl shadow-primary/10">
          DJB
        </div>

        <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Page Not Found
        </h1>
        <p className="mx-auto mb-8 max-w-md text-muted-foreground">
          Sorry, the page you are looking for does not exist or has been moved.
          Let us help you find what you need.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Button asChild className="elevated shadow-lg shadow-primary/25 active:scale-[0.98] transition-transform">
            <Link href="/">Go Home</Link>
          </Button>
          <Button asChild variant="outline" className="border-primary/10 hover:border-primary/20">
            <Link href="/rentals">Browse Rentals</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
