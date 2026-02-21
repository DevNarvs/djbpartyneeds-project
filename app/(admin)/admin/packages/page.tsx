"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PackageForm } from "@/components/admin/package-form";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function AdminPackagesPage() {
  const { sessionToken, isAdmin } = useAuth();
  const packages = useQuery(api.packages.listPackages, { activeOnly: false });
  const createPackage = useMutation(api.packages.createPackage);
  const updatePackage = useMutation(api.packages.updatePackage);
  const deletePackage = useMutation(api.packages.deletePackage);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPackage, setEditingPackage] = useState<Doc<"packages"> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-destructive">Unauthorized: Admin access required.</p>
      </div>
    );
  }

  const handleCreate = () => {
    setEditingPackage(null);
    setIsFormOpen(true);
  };

  const handleEdit = (pkg: Doc<"packages">) => {
    setEditingPackage(pkg);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: Id<"packages">) => {
    if (!sessionToken) return;
    try {
      await deletePackage({ sessionToken, id });
      toast.success("Package deleted successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete package"
      );
    }
  };

  const handleSubmit = async (data: {
    name: string;
    description: string;
    items: { rentalItemId: Id<"rentalItems">; quantity: number }[];
    decorationId?: Id<"decorations">;
    includesVenue: boolean;
    packagePrice: number;
    isActive: boolean;
  }) => {
    if (!sessionToken) return;
    setIsSubmitting(true);
    try {
      if (editingPackage) {
        await updatePackage({
          sessionToken,
          id: editingPackage._id,
          ...data,
          images: editingPackage.images,
        });
        toast.success("Package updated successfully");
      } else {
        await createPackage({
          sessionToken,
          ...data,
          images: [],
        });
        toast.success("Package created successfully");
      }
      setIsFormOpen(false);
      setEditingPackage(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save package"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Packages</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage party packages for clients.
          </p>
        </div>
        <Button onClick={handleCreate} className="btn-shimmer rounded-lg active:scale-[0.98] transition-transform">
          <Plus className="mr-2 h-4 w-4" />
          Create Package
        </Button>
      </div>

      {packages === undefined ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      ) : packages.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-lg font-medium text-muted-foreground">
            No packages yet
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Create your first party package to get started.
          </p>
          <Button onClick={handleCreate} className="mt-4 btn-shimmer rounded-lg active:scale-[0.98] transition-transform">
            <Plus className="mr-2 h-4 w-4" />
            Create Package
          </Button>
        </div>
      ) : (
        <div className="elevated rounded-2xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name</TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Items</TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Venue</TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Price</TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</TableHead>
                <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.map((pkg) => (
                <TableRow key={pkg._id} className="hover:bg-muted/30 transition-colors duration-150">
                  <TableCell className="font-medium">{pkg.name}</TableCell>
                  <TableCell>
                    {pkg.items.length} item{pkg.items.length !== 1 ? "s" : ""}
                  </TableCell>
                  <TableCell>
                    {pkg.includesVenue ? (
                      <Badge variant="default" className="rounded-full">Yes</Badge>
                    ) : (
                      <span className="text-muted-foreground">No</span>
                    )}
                  </TableCell>
                  <TableCell>
                    ₱{pkg.packagePrice.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={pkg.isActive ? "default" : "secondary"}
                      className="rounded-full"
                    >
                      {pkg.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-lg active:scale-[0.98] transition-transform"
                        onClick={() => handleEdit(pkg)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-lg active:scale-[0.98] transition-transform"
                        onClick={() => handleDelete(pkg._id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPackage ? "Edit Package" : "Create Package"}
            </DialogTitle>
          </DialogHeader>
          <PackageForm
            pkg={editingPackage}
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingPackage(null);
            }}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
