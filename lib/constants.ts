import type { RentalCategory, DecorationCategory } from "@/types";

export const RENTAL_CATEGORY_LABELS: Record<RentalCategory, string> = {
  karaoke: "Karaoke",
  table_small: "Small Table",
  table_large: "Large Table",
  chair: "Chair",
  tent: "Tent",
};

export const RENTAL_CATEGORIES: RentalCategory[] = [
  "karaoke",
  "table_small",
  "table_large",
  "chair",
  "tent",
];

export const DECORATION_CATEGORY_LABELS: Record<DecorationCategory, string> = {
  birthday: "Birthday",
  wedding: "Wedding",
  corporate: "Corporate",
  kids: "Kids Party",
  holiday: "Holiday",
  custom: "Custom",
};

export const DECORATION_CATEGORIES: DecorationCategory[] = [
  "birthday",
  "wedding",
  "corporate",
  "kids",
  "holiday",
  "custom",
];

export const PLACEHOLDER_IMAGE = "/placeholder-item.svg";
