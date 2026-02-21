"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ClientTable } from "@/components/admin/client-table";
import { ClientProfile } from "@/components/admin/client-profile";
import { Id } from "@/convex/_generated/dataModel";
import { Search } from "lucide-react";

export default function AdminClientsPage() {
  const { isAdmin, isLoading: authLoading } = useAuth();
  const [search, setSearch] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<Id<"users"> | null>(
    null
  );

  const clients = useQuery(api.clients.listClients, {
    search: search || undefined,
  });

  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="mb-8 h-10 w-64" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-destructive">Unauthorized: Admin access required.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Client Management</h1>
        <p className="text-muted-foreground mt-1">
          View clients, their booking history, and spending.
        </p>
      </div>

      <div className="relative mb-6 max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 rounded-xl"
        />
      </div>

      {clients === undefined ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <ClientTable
          clients={clients}
          onViewProfile={(id) => setSelectedClientId(id)}
        />
      )}

      <Dialog
        open={selectedClientId !== null}
        onOpenChange={(open) => !open && setSelectedClientId(null)}
      >
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Client Profile</DialogTitle>
          </DialogHeader>
          {selectedClientId && (
            <ClientProfile clientId={selectedClientId} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
