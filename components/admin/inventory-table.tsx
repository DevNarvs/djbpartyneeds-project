"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RENTAL_CATEGORY_LABELS } from "@/lib/constants";
import type { RentalCategory } from "@/types";
import { Edit, Trash2, ToggleLeft, ToggleRight } from "lucide-react";

interface RentalItem {
  _id: string;
  name: string;
  description: string;
  category: RentalCategory;
  pricePerDay: number;
  totalStock: number;
  specifications?: string;
  isActive: boolean;
  images: string[];
  imageUrls: string[];
}

interface InventoryTableProps {
  items: RentalItem[];
  onEdit: (item: RentalItem) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
}

export function InventoryTable({
  items,
  onEdit,
  onDelete,
  onToggleActive,
}: InventoryTableProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border py-16 text-center">
        <p className="text-lg font-medium text-muted-foreground">
          No rental items yet
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Create your first rental item to get started
        </p>
      </div>
    );
  }

  return (
    <div className="elevated rounded-2xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Item</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Category</TableHead>
            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Price/Day</TableHead>
            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Stock</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Status</TableHead>
            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => (
            <TableRow key={item._id} className="hover:bg-muted/30 transition-colors duration-150">
              <TableCell>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-muted">
                    <img
                      src={
                        item.imageUrls.length > 0
                          ? item.imageUrls[0]
                          : "/placeholder-item.svg"
                      }
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <span className="font-medium">{item.name}</span>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary" className="rounded-full">
                  {RENTAL_CATEGORY_LABELS[item.category]}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                &#8369;{item.pricePerDay.toLocaleString()}
              </TableCell>
              <TableCell className="text-right">{item.totalStock}</TableCell>
              <TableCell>
                <Badge
                  variant={item.isActive ? "default" : "destructive"}
                  className="rounded-full"
                >
                  {item.isActive ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-lg active:scale-[0.98] transition-transform"
                    onClick={() => onToggleActive(item._id)}
                    title={item.isActive ? "Deactivate" : "Activate"}
                  >
                    {item.isActive ? (
                      <ToggleRight className="h-4 w-4 text-green-600" />
                    ) : (
                      <ToggleLeft className="h-4 w-4 text-muted-foreground" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-lg active:scale-[0.98] transition-transform"
                    onClick={() => onEdit(item)}
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-lg active:scale-[0.98] transition-transform"
                    onClick={() => onDelete(item._id)}
                    title="Delete"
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
  );
}
