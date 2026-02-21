"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Package,
  Building2,
  Sparkles,
  BoxIcon,
  Users,
  Truck,
  Tag,
  BarChart3,
  Settings,
  Calendar,
} from "lucide-react";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/inventory", label: "Inventory", icon: BoxIcon },
  { href: "/admin/venue", label: "Venue", icon: Building2 },
  { href: "/admin/decorations", label: "Decorations", icon: Sparkles },
  { href: "/admin/packages", label: "Packages", icon: Package },
  { href: "/admin/clients", label: "Clients", icon: Users },
  { href: "/admin/delivery", label: "Delivery", icon: Truck },
  { href: "/admin/calendar", label: "Calendar", icon: Calendar },
  { href: "/admin/promotions", label: "Promotions", icon: Tag },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-white lg:block">
      <div className="flex h-full flex-col">
        <div className="border-b border-border p-4">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-[oklch(0.55_0.18_250)] text-primary-foreground text-xs font-bold shadow-lg shadow-primary/25">
              DJB
            </div>
            <span className="font-semibold tracking-tight">Admin Panel</span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== "/admin" && pathname.startsWith(item.href));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      isActive
                        ? "border-l-2 border-primary bg-primary/8 font-medium text-primary"
                        : "border-l-2 border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
