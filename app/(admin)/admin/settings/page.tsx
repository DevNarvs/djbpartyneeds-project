"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { SettingsForm } from "@/components/admin/settings-form";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const { sessionToken, isAdmin } = useAuth();
  const settings = useQuery(api.settings.getSettings);
  const updateSetting = useMutation(api.settings.updateSetting);

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-destructive">Unauthorized: Admin access required.</p>
      </div>
    );
  }

  const handleSave = async (key: string, value: string) => {
    if (!sessionToken) return;
    try {
      await updateSetting({ sessionToken, key, value });
      toast.success("Setting updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update setting"
      );
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Configure business information and operational settings.
        </p>
      </div>

      <div className="max-w-2xl">
        {settings === undefined ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-end gap-3">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-10 w-full" />
                </div>
                <Skeleton className="h-9 w-16" />
              </div>
            ))}
          </div>
        ) : (
          <SettingsForm settings={settings} onSave={handleSave} />
        )}
      </div>
    </div>
  );
}
