"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  Menu,
  CalendarDays,
  User,
  LayoutDashboard,
  LogOut,
  Sparkles,
  PartyPopper,
  Building2,
  Palette,
  Package,
} from "lucide-react";

const navLinks = [
  { href: "/rentals", label: "Rentals", icon: PartyPopper },
  { href: "/venue", label: "Venue", icon: Building2 },
  { href: "/decorations", label: "Decorations", icon: Palette },
  { href: "/packages", label: "Packages", icon: Package },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const pathname = usePathname();

  const handleClose = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          className="md:hidden flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted transition-colors"
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5 text-foreground" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[300px] border-l-border/50 bg-background/95 backdrop-blur-xl p-0 flex flex-col"
      >
        {/* Header */}
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white font-bold text-sm shadow-sm shadow-primary/25">
              DJ
            </div>
            <span className="text-lg font-bold tracking-tight text-foreground">
              DJB Party Needs
            </span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 overflow-y-auto">
          <div className="space-y-0.5">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                pathname.startsWith(link.href + "/");
              const Icon = link.icon;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={handleClose}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <Icon className={cn("h-4.5 w-4.5", isActive ? "text-primary" : "text-muted-foreground/70")} />
                  {link.label}
                  {isActive && (
                    <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* User Section */}
          {isAuthenticated && (
            <>
              <div className="my-3 mx-3 h-px bg-border/60" />

              {/* User info */}
              <div className="px-3 py-2 mb-1">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-semibold">
                    {user?.fullName?.charAt(0)?.toUpperCase() ?? "U"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {user?.fullName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-0.5">
                <Link
                  href="/bookings"
                  onClick={handleClose}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                    pathname === "/bookings"
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <CalendarDays className="h-4.5 w-4.5" />
                  My Bookings
                </Link>
                <Link
                  href="/profile"
                  onClick={handleClose}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                    pathname === "/profile"
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  <User className="h-4.5 w-4.5" />
                  Profile
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={handleClose}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                      pathname.startsWith("/admin")
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted"
                    )}
                  >
                    <LayoutDashboard className="h-4.5 w-4.5" />
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </>
          )}
        </nav>

        {/* Bottom Section */}
        <div className="p-4 border-t border-border/50">
          {isAuthenticated ? (
            <div className="space-y-2">
              <Link href="/book" onClick={handleClose}>
                <Button className="w-full rounded-xl font-semibold shadow-sm shadow-primary/20">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Book Now
                </Button>
              </Link>
              <button
                onClick={() => {
                  logout();
                  handleClose();
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-destructive hover:bg-destructive/5 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <Link href="/auth/register" onClick={handleClose}>
                <Button className="w-full rounded-xl font-semibold shadow-sm shadow-primary/20">
                  Get Started
                </Button>
              </Link>
              <Link href="/auth/login" onClick={handleClose}>
                <Button
                  variant="ghost"
                  className="w-full rounded-xl text-muted-foreground hover:text-foreground"
                >
                  Sign in
                </Button>
              </Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
