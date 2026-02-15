"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Eye } from "lucide-react";
import type { ReelRecord } from "@/types";
import { useExploreReels } from "@/hooks/use-explore-reels";
import { ExploreReelCard } from "./explore/explore-reel-card";
import { ExploreShimmerCard } from "./explore/explore-shimmer-card";

const EXPLORE_SERVER_ALL = "all";

export function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const exploreServer = searchParams?.get("exploreServer") ?? EXPLORE_SERVER_ALL;
  const serverId = exploreServer === EXPLORE_SERVER_ALL ? null : exploreServer;

  const { reels, pagination, isLoading, isFetching, lastCardRef } =
    useExploreReels(serverId);

  const handleCardClick = (reel: ReelRecord) => {
    router.push(`/?tab=reels&reel=${reel.social_id}`, { scroll: false });
  };

  if (isLoading && reels.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <ExploreShimmerCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (!isLoading && reels.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 py-16 text-muted-foreground">
        <Eye className="h-10 w-10" />
        <p className="text-sm font-medium text-foreground">Нет рилсов</p>
        <p className="text-xs text-center max-w-[280px]">
          Пока нет коротких видео. Будьте первым, кто загрузит рил.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 min-h-0">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 pb-4">
        {reels.map((reel, idx) => {
          const isLast = idx === reels.length - 1;
          return (
            <div key={reel.social_id} ref={isLast ? lastCardRef : undefined}>
              <ExploreReelCard
                reel={reel}
                onClick={() => handleCardClick(reel)}
              />
            </div>
          );
        })}
        {isFetching &&
          Array.from({ length: 4 }).map((_, i) => (
            <ExploreShimmerCard key={`fetching-${i}`} />
          ))}
      </div>
    </div>
  );
}
