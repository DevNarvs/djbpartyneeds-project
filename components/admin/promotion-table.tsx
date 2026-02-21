"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import { Doc, Id } from "@/convex/_generated/dataModel";

const applicableLabels: Record<string, string> = {
  all: "All",
  equipment: "Equipment",
  venue: "Venue",
  decorations: "Decorations",
  packages: "Packages",
};

interface PromotionTableProps {
  promotions: Doc<"promotions">[];
  onEdit: (promotion: Doc<"promotions">) => void;
  onDelete: (id: Id<"promotions">) => void;
}

export function PromotionTable({
  promotions,
  onEdit,
  onDelete,
}: PromotionTableProps) {
  if (promotions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-lg font-medium text-muted-foreground">
          No promotions yet
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          Create your first promo code to get started.
        </p>
      </div>
    );
  }

  const now = Date.now();

  return (
    <div className="elevated rounded-2xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Code</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Discount</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Applies To</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Uses</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Validity</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</TableHead>
            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {promotions.map((promo) => {
            const isExpired = now > promo.endDate;
            const isNotStarted = now < promo.startDate;
            const isMaxedOut = promo.currentUses >= promo.maxUses;

            return (
              <TableRow key={promo._id} className="hover:bg-muted/30 transition-colors duration-150">
                <TableCell className="font-mono font-medium">
                  {promo.code}
                </TableCell>
                <TableCell>
                  {promo.type === "percentage"
                    ? `${promo.value}%`
                    : `₱${promo.value.toLocaleString()}`}
                </TableCell>
                <TableCell>
                  {applicableLabels[promo.applicableTo] ?? promo.applicableTo}
                </TableCell>
                <TableCell>
                  {promo.currentUses} / {promo.maxUses}
                </TableCell>
                <TableCell className="text-xs">
                  {new Date(promo.startDate).toLocaleDateString()} -{" "}
                  {new Date(promo.endDate).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  {!promo.isActive ? (
                    <Badge variant="secondary" className="rounded-full text-xs font-medium px-2.5 py-1">Inactive</Badge>
                  ) : isExpired ? (
                    <Badge className="rounded-full text-xs font-medium px-2.5 py-1 bg-red-50 text-red-700 border border-red-200">Expired</Badge>
                  ) : isNotStarted ? (
                    <Badge variant="outline" className="rounded-full text-xs font-medium px-2.5 py-1">Scheduled</Badge>
                  ) : isMaxedOut ? (
                    <Badge variant="secondary" className="rounded-full text-xs font-medium px-2.5 py-1">Maxed Out</Badge>
                  ) : (
                    <Badge className="rounded-full text-xs font-medium px-2.5 py-1 bg-green-50 text-green-700 border border-green-200">Active</Badge>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-lg active:scale-[0.98] transition-transform"
                      onClick={() => onEdit(promo)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="rounded-lg active:scale-[0.98] transition-transform"
                      onClick={() => onDelete(promo._id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
