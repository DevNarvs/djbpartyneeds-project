import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Party Packages | DJB Party Needs",
  description:
    "Save with our bundled party packages. Karaoke, tables, chairs, decorations, and venue combinations at discounted prices.",
};

export default function PackagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
