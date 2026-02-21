"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { X, Plus, Save, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface VenueFormProps {
  venue: {
    name: string;
    description: string;
    images: string[];
    imageUrls: string[];
    capacity: number;
    pricePerDay: number;
    amenities: string[];
    address: string;
    isActive: boolean;
  };
}

export function VenueForm({ venue }: VenueFormProps) {
  const { sessionToken } = useAuth();
  const updateVenue = useMutation(api.venue.updateVenue);

  const [name, setName] = useState(venue.name);
  const [description, setDescription] = useState(venue.description);
  const [capacity, setCapacity] = useState(venue.capacity.toString());
  const [pricePerDay, setPricePerDay] = useState(venue.pricePerDay.toString());
  const [address, setAddress] = useState(venue.address);
  const [isActive, setIsActive] = useState(venue.isActive);
  const [amenities, setAmenities] = useState<string[]>(venue.amenities);
  const [newAmenity, setNewAmenity] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const addAmenity = () => {
    const trimmed = newAmenity.trim();
    if (trimmed && !amenities.includes(trimmed)) {
      setAmenities([...amenities, trimmed]);
      setNewAmenity("");
    }
  };

  const removeAmenity = (amenity: string) => {
    setAmenities(amenities.filter((a) => a !== amenity));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!sessionToken) {
      toast.error("You must be logged in to update the venue");
      return;
    }

    const capacityNum = parseInt(capacity, 10);
    const priceNum = parseFloat(pricePerDay);

    if (isNaN(capacityNum) || capacityNum <= 0) {
      toast.error("Please enter a valid capacity");
      return;
    }

    if (isNaN(priceNum) || priceNum <= 0) {
      toast.error("Please enter a valid price");
      return;
    }

    setIsSaving(true);

    try {
      await updateVenue({
        sessionToken,
        name,
        description,
        images: venue.images,
        capacity: capacityNum,
        pricePerDay: priceNum,
        amenities,
        address,
        isActive,
      });
      toast.success("Venue updated successfully");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to update venue"
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="elevated rounded-2xl">
        <CardHeader>
          <CardTitle className="tracking-tight">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Venue Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity (guests)</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="pricePerDay">Price per Day (PHP)</Label>
              <Input
                id="pricePerDay"
                type="number"
                min="0"
                step="0.01"
                value={pricePerDay}
                onChange={(e) => setPricePerDay(e.target.value)}
                required
              />
              <p className="text-xs text-muted-foreground">
                Includes 1 karaoke unit
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="isActive">Status</Label>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive(!isActive)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isActive ? "bg-primary" : "bg-muted"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  isActive ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
            <span className="text-sm text-muted-foreground">
              {isActive ? "Active" : "Inactive"}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="elevated rounded-2xl">
        <CardHeader>
          <CardTitle className="tracking-tight">Amenities</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={newAmenity}
              onChange={(e) => setNewAmenity(e.target.value)}
              placeholder="Add an amenity..."
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addAmenity();
                }
              }}
            />
            <Button type="button" variant="outline" size="icon" onClick={addAmenity}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {amenities.map((amenity) => (
              <Badge
                key={amenity}
                variant="secondary"
                className="flex items-center gap-1 pr-1"
              >
                {amenity}
                <button
                  type="button"
                  onClick={() => removeAmenity(amenity)}
                  className="ml-1 rounded-full p-0.5 hover:bg-muted"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            {amenities.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No amenities added yet
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="elevated rounded-2xl">
        <CardHeader>
          <CardTitle className="tracking-tight">Images</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Image upload will be available when Convex file storage is
            configured. Current images: {venue.images.length}
          </p>
        </CardContent>
      </Card>

      <Separator />

      <div className="flex justify-end">
        <Button type="submit" disabled={isSaving} className="btn-shimmer rounded-xl">
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
