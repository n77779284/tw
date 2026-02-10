"use client";

/**
 * Skeleton for one full-screen reel slot in the feed (ReelBoost-style, adapted).
 */
export function ReelSkeleton() {
  return (
    <div className="h-full min-h-[70vh] flex justify-center items-center animate-pulse">
      <div className="flex gap-4 px-4 max-w-5xl w-full justify-center items-center">
        <div className="relative w-full max-w-lg aspect-[9/16] max-h-[85vh] rounded-lg bg-muted" />
        <div className="hidden md:flex flex-col gap-5 translate-y-[120px]">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-full bg-muted p-4 w-10 h-10" />
          ))}
        </div>
      </div>
    </div>
  );
}
