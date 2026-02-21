"use client";

import { use } from "react";
import { BookingDetail } from "@/components/booking/booking-detail";

export default function BookingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  return (
    <div className="container mx-auto px-4 py-8">
      <BookingDetail bookingId={id} />
    </div>
  );
}
