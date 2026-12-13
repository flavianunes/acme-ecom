import { Skeleton } from "@/components/ui/skeleton";

import { BagHeader } from "./bag-header";

/** Page column, list and summary side by side from `lg` (summary 380px wide). */
export const BAG_PAGE_CLASS = "flex flex-col gap-8 md:gap-10";
export const BAG_COLUMNS_CLASS =
  "grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14";
export const BAG_LIST_COLUMN_CLASS = "relative flex min-w-0 flex-col gap-6";

/** Rows in the same grid as the bag lines, shown until the bag hydrates. */
export function BagListSkeleton() {
  return (
    <div aria-busy="true">
      <span className="sr-only" role="status">
        Carregando sacola…
      </span>
      <div className="flex flex-col divide-y border-y">
        {[0, 1].map((index) => (
          <div
            key={index}
            className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-3 py-6 md:grid-cols-[8rem_minmax(0,1fr)] md:gap-x-6"
          >
            <Skeleton className="size-24 rounded-2xl md:row-span-2 md:size-32 md:rounded-3xl" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-5 w-24" />
            </div>
            <div className="col-span-2 flex items-center justify-between gap-4 md:col-span-1 md:col-start-2">
              <Skeleton className="h-11 w-32 rounded-full" />
              <Skeleton className="h-5 w-16" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BagSummarySkeleton() {
  return (
    <div className="flex flex-col gap-6 rounded-3xl bg-muted p-6 md:p-8">
      <Skeleton className="h-6 w-24 bg-background" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-5 w-full bg-background" />
        <Skeleton className="h-8 w-full bg-background" />
      </div>
      <Skeleton className="h-12 w-full rounded-full bg-background" />
    </div>
  );
}

/** Loading state of the whole page, in the same layout as the filled bag. */
export function BagSkeleton() {
  return (
    <div className={BAG_PAGE_CLASS}>
      <BagHeader />
      <div className={BAG_COLUMNS_CLASS}>
        <div className={BAG_LIST_COLUMN_CLASS}>
          <BagListSkeleton />
        </div>
        <BagSummarySkeleton />
      </div>
    </div>
  );
}
