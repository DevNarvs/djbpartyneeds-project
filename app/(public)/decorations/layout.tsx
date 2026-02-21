import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Decorations | DJB Party Needs",
  description:
    "Browse decoration packages for your party or event. Birthday, wedding, corporate, and custom themes available.",
};

export default function DecorationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
