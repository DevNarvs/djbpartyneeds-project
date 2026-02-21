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
import { DecorationForm } from "@/components/admin/decoration-form";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { DecorationCategory } from "@/types";

const categoryLabels: Record<string, string> = {
  birthday: "Birthday",
  wedding: "Wedding",
  corporate: "Corporate",
  kids: "Kids Party",
  holiday: "Holiday",
  custom: "Custom",
};

export default function AdminDecorationsPage() {
  const { sessionToken, isAdmin } = useAuth();
  const decorations = useQuery(api.decorations.listDecorations, {});
  const createDecoration = useMutation(api.decorations.createDecoration);
  const updateDecoration = useMutation(api.decorations.updateDecoration);
  const deleteDecoration = useMutation(api.decorations.deleteDecoration);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDecoration, setEditingDecoration] = useState<Doc<"decorations"> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p className="text-destructive">Unauthorized: Admin access required.</p>
      </div>
    );
  }

  const handleCreate = () => {
    setEditingDecoration(null);
    setIsFormOpen(true);
  };

  const handleEdit = (decoration: Doc<"decorations">) => {
    setEditingDecoration(decoration);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: Id<"decorations">) => {
    if (!sessionToken) return;
    try {
      await deleteDecoration({ sessionToken, id });
      toast.success("Decoration deleted successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete decoration"
      );
    }
  };

  const handleSubmit = async (data: {
    name: string;
    description: string;
    category: DecorationCategory;
    price: number;
    includedItems: string[];
    isActive: boolean;
  }) => {
    if (!sessionToken) return;
    setIsSubmitting(true);
    try {
      if (editingDecoration) {
        await updateDecoration({
          sessionToken,
          id: editingDecoration._id,
          ...data,
          images: editingDecoration.images,
        });
        toast.success("Decoration updated successfully");
      } else {
        await createDecoration({
          sessionToken,
          ...data,
          images: [],
        });
        toast.success("Decoration created successfully");
      }
      setIsFormOpen(false);
      setEditingDecoration(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save decoration"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Decorations</h1>
          <p className="text-muted-foreground mt-1">
            Manage decoration packages for clients.
          </p>
        </div>
        <Button onClick={handleCreate} className="btn-shimmer rounded-lg active:scale-[0.98] transition-transform">
          <Plus className="mr-2 h-4 w-4" />
          Add Decoration
        </Button>
      </div>

      {decorations === undefined ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-2xl" />
          ))}
        </div>
      ) : decorations.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-lg font-medium text-muted-foreground">
            No decorations yet
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Create your first decoration package to get started.
          </p>
          <Button onClick={handleCreate} className="mt-4 btn-shimmer rounded-lg active:scale-[0.98] transition-transform">
            <Plus className="mr-2 h-4 w-4" />
            Add Decoration
          </Button>
        </div>
      ) : (
        <div className="elevated rounded-2xl overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name</TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Category</TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Price</TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Items</TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</TableHead>
                <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {decorations.map((decoration) => (
                <TableRow key={decoration._id} className="hover:bg-muted/30 transition-colors duration-150">
                  <TableCell className="font-medium">
                    {decoration.name}
                  </TableCell>
                  <TableCell>
                    {categoryLabels[decoration.category] ?? decoration.category}
                  </TableCell>
                  <TableCell>₱{decoration.price.toLocaleString()}</TableCell>
                  <TableCell>
                    {decoration.includedItems.length} item
                    {decoration.includedItems.length !== 1 ? "s" : ""}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={decoration.isActive ? "default" : "secondary"}
                      className="rounded-full"
                    >
                      {decoration.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-lg active:scale-[0.98] transition-transform"
                        onClick={() => handleEdit(decoration)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-lg active:scale-[0.98] transition-transform"
                        onClick={() => handleDelete(decoration._id)}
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingDecoration ? "Edit Decoration" : "Add Decoration"}
            </DialogTitle>
          </DialogHeader>
          <DecorationForm
            decoration={editingDecoration}
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingDecoration(null);
            }}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
