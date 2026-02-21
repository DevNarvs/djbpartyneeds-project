"use client";

import { useAuth } from "@/hooks/use-auth";
import { ProfileForm } from "@/components/shared/profile-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Mail } from "lucide-react";

export default function ProfilePage() {
  const { user, isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8">
        <Skeleton className="mb-8 h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8 text-center">
        <p className="text-muted-foreground">
          Please log in to view your profile.
        </p>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-bold tracking-tight mb-6">My Profile</h1>

      <Card className="elevated rounded-2xl border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Account Information</CardTitle>
            <Badge variant="secondary" className="capitalize">
              {user.role}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Mail className="h-4 w-4" />
            {user.email}
          </div>
          <p className="text-xs text-muted-foreground mb-4">
            Member since {new Date(user.createdAt).toLocaleDateString()}
          </p>

          <Separator className="my-4" />

          <ProfileForm
            userId={user._id}
            initialFullName={user.fullName}
            initialPhone={user.phone}
            initialAddress={user.address}
          />
        </CardContent>
      </Card>
    </div>
  );
}
