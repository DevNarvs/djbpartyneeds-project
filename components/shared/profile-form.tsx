"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";

interface ProfileFormProps {
  userId: Id<"users">;
  initialFullName: string;
  initialPhone: string;
  initialAddress: string;
}

export function ProfileForm({
  userId,
  initialFullName,
  initialPhone,
  initialAddress,
}: ProfileFormProps) {
  const { sessionToken } = useAuth();
  const updateProfile = useMutation(api.users.updateProfile);

  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState(initialAddress);
  const [isSaving, setIsSaving] = useState(false);

  const hasChanges =
    fullName !== initialFullName ||
    phone !== initialPhone ||
    address !== initialAddress;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToken || !hasChanges) return;

    setIsSaving(true);
    try {
      await updateProfile({
        sessionToken,
        userId,
        fullName: fullName.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update profile"
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name</Label>
        <Input
          id="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone</Label>
        <Input
          id="phone"
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+63 XXX XXX XXXX"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Delivery Address</Label>
        <Input
          id="address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter your delivery address"
        />
      </div>

      <Button type="submit" disabled={isSaving || !hasChanges}>
        {isSaving ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
