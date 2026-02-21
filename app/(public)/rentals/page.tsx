import type { Metadata } from "next";
import { RentalsPageContent } from "@/components/rentals/rentals-page-content";

export const metadata: Metadata = {
  title: "Rental Items | DJB Party Needs",
  description:
    "Browse our karaoke equipment, tables, chairs, tent, and more for your next event. All items delivered at 8:00 AM and picked up at 8:00 AM the next day.",
};

export default function RentalsPage() {
  return <RentalsPageContent />;
}
