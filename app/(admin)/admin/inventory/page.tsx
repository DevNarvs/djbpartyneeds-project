"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { InventoryTable } from "@/components/admin/inventory-table";
import { InventoryForm } from "@/components/admin/inventory-form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { RentalCategory } from "@/types";

interface EditableItem {
  _id: string;
  name: string;
  description: string;
  category: RentalCategory;
  pricePerDay: number;
  totalStock: number;
  specifications?: string;
  images: string[];
}

export default function AdminInventoryPage() {
  const { isAdmin, isLoading: authLoading, sessionToken } = useAuth();
  const items = useQuery(api.rentalItems.list, { activeOnly: false });
  const removeItem = useMutation(api.rentalItems.remove);
  const toggleActive = useMutation(api.rentalItems.toggleActive);

  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<EditableItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
      <div className="container mx-auto flex flex-col items-center justify-center px-4 py-16">
        <p className="text-lg font-medium text-destructive">
          Access Denied
        </p>
        <p className="mt-1 text-muted-foreground">
          Admin privileges required.
        </p>
      </div>
    );
  }

  const handleEdit = (item: EditableItem) => {
    setEditItem(item);
    setFormOpen(true);
  };

  const handleCreate = () => {
    setEditItem(null);
    setFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteId || !sessionToken) return;
    setIsDeleting(true);
    try {
      await removeItem({ id: deleteId as never, sessionToken });
      toast.success("Rental item deleted");
      setDeleteId(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Delete failed";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (id: string) => {
    if (!sessionToken) return;
    try {
      const result = await toggleActive({ id: id as never, sessionToken });
      toast.success(
        result.isActive ? "Item activated" : "Item deactivated"
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Operation failed";
      toast.error(message);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory Management</h1>
          <p className="mt-1 text-muted-foreground">
            Manage rental items, pricing, and stock levels
          </p>
        </div>
        <Button onClick={handleCreate} className="btn-shimmer rounded-lg active:scale-[0.98] transition-transform">
          <Plus className="mr-2 h-4 w-4" />
          Add Item
        </Button>
      </div>

      {items === undefined ? (
        <div className="space-y-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : (
        <InventoryTable
          items={items}
          onEdit={handleEdit}
          onDelete={(id) => setDeleteId(id)}
          onToggleActive={handleToggleActive}
        />
      )}

      {/* Create/Edit Form Dialog */}
      <InventoryForm
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditItem(null);
        }}
        editItem={editItem}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteId !== null}
        onOpenChange={(open) => !open && setDeleteId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Rental Item</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this item? This action cannot be
              undone. Consider deactivating it instead if you may need it later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteId(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
