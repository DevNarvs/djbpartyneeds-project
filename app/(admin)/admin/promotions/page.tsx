"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PromotionForm } from "@/components/admin/promotion-form";
import { PromotionTable } from "@/components/admin/promotion-table";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { PromotionType, PromotionApplicableTo } from "@/types";

export default function AdminPromotionsPage() {
  const { sessionToken, isAdmin, isLoading: authLoading } = useAuth();
  const promotions = useQuery(api.promotions.listPromotions);
  const createPromotion = useMutation(api.promotions.createPromotion);
  const updatePromotion = useMutation(api.promotions.updatePromotion);
  const deletePromotion = useMutation(api.promotions.deletePromotion);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Doc<"promotions"> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleCreate = () => {
    setEditingPromotion(null);
    setIsFormOpen(true);
  };

  const handleEdit = (promo: Doc<"promotions">) => {
    setEditingPromotion(promo);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: Id<"promotions">) => {
    if (!sessionToken) return;
    try {
      await deletePromotion({ sessionToken, id });
      toast.success("Promotion deleted successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete promotion"
      );
    }
  };

  const handleSubmit = async (data: {
    code: string;
    type: PromotionType;
    value: number;
    minOrderAmount?: number;
    maxUses: number;
    applicableTo: PromotionApplicableTo;
    startDate: number;
    endDate: number;
    isActive: boolean;
  }) => {
    if (!sessionToken) return;
    setIsSubmitting(true);
    try {
      if (editingPromotion) {
        await updatePromotion({
          sessionToken,
          id: editingPromotion._id,
          ...data,
        });
        toast.success("Promotion updated successfully");
      } else {
        await createPromotion({
          sessionToken,
          ...data,
        });
        toast.success("Promotion created successfully");
      }
      setIsFormOpen(false);
      setEditingPromotion(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save promotion"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Promotions</h1>
          <p className="text-muted-foreground mt-1">
            Create and manage discount codes for clients.
          </p>
        </div>
        <Button onClick={handleCreate} className="btn-shimmer rounded-lg active:scale-[0.98] transition-transform">
          <Plus className="mr-2 h-4 w-4" />
          Create Promo Code
        </Button>
      </div>

      {promotions === undefined ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <PromotionTable
          promotions={promotions}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPromotion ? "Edit Promotion" : "Create Promotion"}
            </DialogTitle>
          </DialogHeader>
          <PromotionForm
            promotion={editingPromotion}
            onSubmit={handleSubmit}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingPromotion(null);
            }}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
