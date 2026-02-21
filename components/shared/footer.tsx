import Link from "next/link";
import { Music, MapPin, Phone, Mail, Clock } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative bg-muted/40">
      {/* Gradient top border */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/15 to-transparent" />

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2">
              <Music className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-bold font-serif text-primary">DJB Party Needs</h3>
            </div>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
              Your one-stop shop for karaoke equipment, party rentals, venue
              booking, and decoration packages. Making every celebration
              unforgettable since day one.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold">Browse</h4>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  href="/rentals"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  Rental Items
                </Link>
              </li>
              <li>
                <Link
                  href="/venue"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  Venue
                </Link>
              </li>
              <li>
                <Link
                  href="/decorations"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  Decorations
                </Link>
              </li>
              <li>
                <Link
                  href="/packages"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  Packages
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-sm font-semibold">Account</h4>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  href="/auth/login"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  Login
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/register"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  Register
                </Link>
              </li>
              <li>
                <Link
                  href="/bookings"
                  className="text-sm text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  My Bookings
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold">Contact Us</h4>
            <ul className="mt-3 space-y-2.5">
              <li className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-primary/60" />
                <span>DJB Party Needs</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4 shrink-0 text-primary/60" />
                <span>Contact us for inquiries</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4 shrink-0 text-primary/60" />
                <span>info@djbpartyneeds.com</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="h-4 w-4 shrink-0 text-primary/60" />
                <span>Open daily: 8:00 AM - 8:00 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border/50 pt-6 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} DJB Party Needs. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
