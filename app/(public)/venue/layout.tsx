import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Venue - DJB Function Hall | DJB Party Needs",
  description:
    "Book our indoor function hall for your events. Includes 1 karaoke unit. Delivery at 8 AM, pickup at 8 AM the next day.",
};

export default function VenueLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
