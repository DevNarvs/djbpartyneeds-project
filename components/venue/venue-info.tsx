"use client";

import {
  Users,
  MapPin,
  Music,
  CheckCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface VenueInfoProps {
  name: string;
  description: string;
  capacity: number;
  pricePerDay: number;
  amenities: string[];
  address: string;
}

export function VenueInfo({
  name,
  description,
  capacity,
  pricePerDay,
  amenities,
  address,
}: VenueInfoProps) {
  return (
    <div className="space-y-6">
      {/* Title & Price */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{name}</h1>
        <div className="mt-2 flex items-center gap-2 text-muted-foreground">
          <MapPin className="h-4 w-4" />
          <span className="text-sm">{address}</span>
        </div>
      </div>

      {/* Price card */}
      <Card>
        <CardContent className="flex items-center justify-between p-4">
          <div>
            <p className="text-sm text-muted-foreground">Price per day</p>
            <p className="font-serif text-3xl font-bold text-primary">
              PHP {pricePerDay.toLocaleString()}
            </p>
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <Music className="h-4 w-4" />
            <span>Includes 1 Karaoke Unit</span>
          </div>
        </CardContent>
      </Card>

      {/* Capacity */}
      <div className="flex items-center gap-2">
        <Users className="h-5 w-5 text-primary" />
        <span className="font-medium">Capacity:</span>
        <span>{capacity} guests</span>
      </div>

      <Separator />

      {/* Description */}
      <div>
        <h2 className="text-lg font-semibold tracking-tight mb-2">About the Venue</h2>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </div>

      <Separator />

      {/* Amenities */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Amenities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {amenities.map((amenity) => (
              <div key={amenity} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-primary" />
                <span className="text-sm">{amenity}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Note about karaoke inclusion */}
      <Badge variant="secondary" className="text-xs">
        Venue booking always includes 1 karaoke unit at no extra cost
      </Badge>
    </div>
  );
}
