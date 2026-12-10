import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function CardSkeleton({ lead = false }: { lead?: boolean }) {
  return (
    <div className="flex h-full flex-col gap-4">
      <Skeleton
        className={cn("aspect-square rounded-3xl", lead && "md:aspect-auto md:flex-1")}
      />
      <div className="flex flex-col gap-2">
        <Skeleton className={cn("h-4 w-3/4", lead && "h-7")} />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  );
}

/** Shape of the storefront while products load (announced as a status). */
export function StorefrontSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <p role="status" className="sr-only">
        Carregando produtos
      </p>
      <div aria-hidden="true" className="flex flex-col gap-6 border-b pb-6">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-12 w-64 md:h-16" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <ul aria-hidden="true" className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
        {Array.from({ length: 9 }, (_, index) => (
          <li
            key={index}
            className={index === 0 ? "col-span-2 md:row-span-2" : undefined}
          >
            <CardSkeleton lead={index === 0} />
          </li>
        ))}
      </ul>
    </div>
  );
}
