"use client";

import { Badge } from "@/components/ui/badge";
import { useSpotlight } from "@/hooks/use-spotlight";
import { Doc } from "@/convex/_generated/dataModel";
import { Check, Sparkles } from "lucide-react";

const categoryLabels: Record<string, string> = {
  birthday: "Birthday",
  wedding: "Wedding",
  corporate: "Corporate",
  kids: "Kids Party",
  holiday: "Holiday",
  custom: "Custom",
};

const categoryColors: Record<string, string> = {
  birthday: "bg-sky-50 text-sky-700 border-sky-200/60",
  wedding: "bg-indigo-50 text-indigo-700 border-indigo-200/60",
  corporate: "bg-blue-50 text-blue-700 border-blue-200/60",
  kids: "bg-cyan-50 text-cyan-700 border-cyan-200/60",
  holiday: "bg-teal-50 text-teal-700 border-teal-200/60",
  custom: "bg-slate-50 text-slate-700 border-slate-200/60",
};

interface DecorationCardProps {
  decoration: Doc<"decorations"> & { imageUrls: string[] };
}

export function DecorationCard({ decoration }: DecorationCardProps) {
  const { onMouseMove } = useSpotlight();

  return (
    <div
      className="group relative card-spotlight overflow-hidden rounded-xl border border-border/60 bg-card transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:shadow-primary/[0.05] hover:border-primary/20"
      onMouseMove={onMouseMove}
    >
      {/* Image — square aspect for visual items */}
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {decoration.imageUrls.length > 0 ? (
          <img
            src={decoration.imageUrls[0]}
            alt={decoration.name}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
            <Sparkles className="h-8 w-8 opacity-40" />
            <span className="text-sm">No image</span>
          </div>
        )}

        {/* Hover overlay — reveals included items */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-400 flex flex-col justify-end p-4">
          <div className="translate-y-3 group-hover:translate-y-0 transition-transform duration-300 delay-75">
            {decoration.includedItems.length > 0 && (
              <ul className="space-y-1 mb-2">
                {decoration.includedItems.slice(0, 4).map((item, index) => (
                  <li
                    key={index}
                    className="flex items-center gap-1.5 text-xs text-white/90"
                  >
                    <Check className="h-3 w-3 shrink-0 text-white/70" />
                    {item}
                  </li>
                ))}
                {decoration.includedItems.length > 4 && (
                  <li className="text-xs text-white/60">
                    +{decoration.includedItems.length - 4} more items
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>

        {/* Category pill — top left, color-coded */}
        <div className="absolute top-2.5 left-2.5 z-10">
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-medium border backdrop-blur-sm ${
              categoryColors[decoration.category] ?? "bg-secondary text-secondary-foreground border-border"
            }`}
          >
            {categoryLabels[decoration.category] ?? decoration.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-3.5">
        <h3 className="font-semibold text-sm leading-snug text-foreground line-clamp-1 group-hover:text-primary transition-colors duration-200">
          {decoration.name}
        </h3>
        <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {decoration.description}
        </p>

        {/* Price */}
        <div className="mt-2.5 flex items-baseline gap-1">
          <span className="text-lg font-bold tracking-tight text-primary">
            &#8369;{decoration.price.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
