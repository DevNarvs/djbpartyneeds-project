"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface ClientRow {
  _id: Id<"users">;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  createdAt: number;
  bookingCount: number;
  totalSpent: number;
}

interface ClientTableProps {
  clients: ClientRow[];
  onViewProfile: (clientId: Id<"users">) => void;
}

export function ClientTable({ clients, onViewProfile }: ClientTableProps) {
  if (clients.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-lg font-medium text-muted-foreground">
          No clients found
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          Clients will appear here once they register.
        </p>
      </div>
    );
  }

  return (
    <div className="elevated rounded-2xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40">
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Name</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Email</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Phone</TableHead>
            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Bookings</TableHead>
            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Total Spent</TableHead>
            <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Joined</TableHead>
            <TableHead className="text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow key={client._id} className="hover:bg-muted/30 transition-colors duration-150">
              <TableCell className="font-medium">{client.fullName}</TableCell>
              <TableCell>{client.email}</TableCell>
              <TableCell>{client.phone || "-"}</TableCell>
              <TableCell className="text-right">
                {client.bookingCount}
              </TableCell>
              <TableCell className="text-right">
                &#8369;{client.totalSpent.toLocaleString()}
              </TableCell>
              <TableCell>
                {new Date(client.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-lg active:scale-[0.98] transition-transform"
                  onClick={() => onViewProfile(client._id)}
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
