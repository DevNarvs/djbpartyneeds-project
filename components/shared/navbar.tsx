"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { MobileNav } from "./mobile-nav";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  CalendarDays,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  User,
} from "lucide-react";

const navLinks = [
  { href: "/rentals", label: "Rentals" },
  { href: "/venue", label: "Venue" },
  { href: "/decorations", label: "Decorations" },
  { href: "/packages", label: "Packages" },
];

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const lastScrollY = useRef(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Scroll behavior: show/hide + glassmorphism on scroll
  useEffect(() => {
    const handler = () => {
      const y = window.scrollY;
      setScrolled(y > 10);

      if (Math.abs(y - lastScrollY.current) < 5) return;
      if (y > 100 && y > lastScrollY.current) {
        setHidden(true);
      } else {
        setHidden(false);
      }
      lastScrollY.current = y;
    };
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setDropdownOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out",
        hidden ? "-translate-y-full" : "translate-y-0",
        scrolled
          ? "bg-white/80 backdrop-blur-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
          : "bg-white/50 backdrop-blur-md"
      )}
    >
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white font-bold text-sm shadow-sm shadow-primary/25">
            DJ
          </div>
          <span className="text-lg font-bold tracking-tight text-foreground hidden sm:block">
            DJB Party Needs
          </span>
        </Link>

        {/* Desktop Navigation — centered nav links */}
        <nav className="hidden md:flex items-center gap-0.5">
          {navLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative px-3.5 py-1.5 text-sm font-medium rounded-full transition-all duration-200",
                  isActive
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right — Auth + CTA */}
        <div className="hidden md:flex items-center gap-2">
          {isAuthenticated ? (
            <>
              {/* Book Now CTA */}
              <Link href="/book">
                <Button
                  size="sm"
                  className="rounded-full px-4 font-semibold btn-shimmer shadow-sm shadow-primary/20 active:scale-[0.97] transition-transform"
                >
                  Book Now
                </Button>
              </Link>

              {/* User dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className={cn(
                    "flex items-center gap-2 py-1 pl-1 pr-2 rounded-full transition-colors duration-150",
                    "hover:bg-muted",
                    dropdownOpen && "bg-muted"
                  )}
                >
                  {/* Avatar */}
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold ring-2 ring-background">
                    {user?.fullName?.charAt(0)?.toUpperCase() ?? "U"}
                  </div>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-muted-foreground transition-transform duration-200",
                      dropdownOpen && "rotate-180"
                    )}
                  />
                </button>

                {/* Dropdown menu */}
                <div
                  className={cn(
                    "absolute right-0 top-full mt-2 w-56 origin-top-right",
                    "rounded-xl bg-card border border-border shadow-lg shadow-black/[0.08]",
                    "transition-all duration-200",
                    dropdownOpen
                      ? "opacity-100 scale-100 translate-y-0"
                      : "opacity-0 scale-95 -translate-y-1 pointer-events-none"
                  )}
                >
                  {/* User info */}
                  <div className="p-3 border-b border-border">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {user?.fullName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user?.email}
                    </p>
                  </div>

                  {/* Menu items */}
                  <div className="p-1">
                    <Link
                      href="/bookings"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-muted transition-colors"
                    >
                      <CalendarDays className="h-4 w-4 text-muted-foreground" />
                      My Bookings
                    </Link>
                    <Link
                      href="/profile"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-muted transition-colors"
                    >
                      <User className="h-4 w-4 text-muted-foreground" />
                      Profile
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-foreground hover:bg-muted transition-colors"
                      >
                        <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
                        Admin Dashboard
                      </Link>
                    )}
                  </div>

                  {/* Logout */}
                  <div className="p-1 border-t border-border">
                    <button
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/5 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link href="/auth/login">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground rounded-full px-3"
                >
                  Sign in
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button
                  size="sm"
                  className="rounded-full px-4 font-semibold btn-shimmer shadow-sm shadow-primary/20 active:scale-[0.97] transition-transform"
                >
                  Get Started
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Navigation */}
        <MobileNav />
      </div>

      {/* Gradient bottom border — visible on scroll */}
      <div
        className={cn(
          "absolute bottom-0 inset-x-0 h-px transition-opacity duration-300",
          "bg-gradient-to-r from-transparent via-border to-transparent",
          scrolled ? "opacity-100" : "opacity-0"
        )}
      />
    </header>
  );
}
