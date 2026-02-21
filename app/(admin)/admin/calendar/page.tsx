"use client";

import { useAuth } from "@/hooks/use-auth";
import { AdminCalendar } from "@/components/admin/admin-calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";

export default function AdminCalendarPage() {
  const { user, isLoading: authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="mb-8 h-10 w-64" />
        <Skeleton className="h-[600px] w-full" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-destructive mb-4" />
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="mt-2 text-muted-foreground">
          You must be an admin to access this page.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block text-primary underline hover:no-underline"
        >
          Go to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Calendar</h1>
        <p className="mt-1 text-muted-foreground">
          View all bookings and item availability at a glance
        </p>
      </div>

      <AdminCalendar />
    </div>
  );
}
