import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type SkeletonVariant = "card" | "table-row" | "text" | "page";

interface LoadingSkeletonProps {
  variant?: SkeletonVariant;
  count?: number;
  className?: string;
}

function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-3 rounded-lg border p-4", className)}>
      <Skeleton className="aspect-[4/3] w-full rounded-lg" />
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-8 w-1/3" />
    </div>
  );
}

function TableRowSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-4 border-b py-3", className)}>
      <Skeleton className="h-5 w-1/4" />
      <Skeleton className="h-5 w-1/5" />
      <Skeleton className="h-5 w-1/6" />
      <Skeleton className="h-5 w-1/6" />
      <Skeleton className="ml-auto h-8 w-20" />
    </div>
  );
}

function TextSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-4/6" />
    </div>
  );
}

function PageSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("space-y-6", className)}>
      <div className="space-y-2">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96" />
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function LoadingSkeleton({
  variant = "card",
  count = 1,
  className,
}: LoadingSkeletonProps) {
  const items = Array.from({ length: count });

  switch (variant) {
    case "page":
      return <PageSkeleton className={className} />;
    case "card":
      return (
        <div
          className={cn(
            "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",
            className
          )}
        >
          {items.map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      );
    case "table-row":
      return (
        <div className={cn("space-y-1", className)}>
          {items.map((_, i) => (
            <TableRowSkeleton key={i} />
          ))}
        </div>
      );
    case "text":
      return (
        <div className={cn("space-y-4", className)}>
          {items.map((_, i) => (
            <TextSkeleton key={i} />
          ))}
        </div>
      );
    default:
      return null;
  }
}
