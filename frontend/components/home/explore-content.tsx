"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, Eye } from "lucide-react";
import { getReels, getBackendToken } from "@/lib/backend-api";
import type { ReelRecord } from "@/types";

function getVideoUrl(reel: ReelRecord): string | null {
  const media = reel.Media ?? [];
  const original = media.find((m) => (m as { is_original?: boolean }).is_original);
  if (original?.media_location) return original.media_location;
  const videoLike = media.find(
    (m) =>
      m.media_location &&
      !/\.(jpg|jpeg|png|gif|webp)(\?|$)/i.test(m.media_location)
  );
  if (videoLike?.media_location) return videoLike.media_location;
  return media[0]?.media_location ?? null;
}

function getVideoSrc(url: string | null): string | null {
  if (!url) return null;
  if (url.includes("utfs.io")) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return `/api/proxy-media?url=${encodeURIComponent(url)}`;
  }
  return url;
}

function ExploreReelCard({
  reel,
  onClick,
}: {
  reel: ReelRecord;
  onClick: () => void;
}) {
  const videoUrl = getVideoUrl(reel);
  const src = getVideoSrc(videoUrl);
  const userPic = reel.User?.profile_pic;
  const userName = reel.User?.user_name ?? "User";
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isInView, setIsInView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: "100px", threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const handleMouseEnter = useCallback(() => {
    videoRef.current?.play();
  }, []);

  const handleMouseLeave = useCallback(() => {
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
  }, []);

  return (
    <div className="flex flex-col gap-1.5 cursor-pointer group" onClick={onClick}>
      <div
        ref={containerRef}
        className="relative rounded-lg overflow-hidden h-[250px] bg-black"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {src ? (
          isInView ? (
            <video
              ref={videoRef}
              src={src}
              className="h-full w-full object-cover transition-transform group-hover:scale-105"
              playsInline
              muted
              loop
              preload="auto"
              onLoadedData={(e) => {
                (e.target as HTMLVideoElement).currentTime = 0;
              }}
            />
          ) : (
            <div className="h-full w-full bg-zinc-800" />
          )
        ) : (
          <div className="h-full w-full bg-zinc-800 flex items-center justify-center text-zinc-500 text-sm">
            No video
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-70 z-10" />
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 z-20 text-white">
          <Heart className="h-3.5 w-3.5 fill-current" />
          <span className="text-xs font-medium">{reel.total_likes}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative w-6 h-6 rounded-full overflow-hidden bg-zinc-700 shrink-0">
          {userPic ? (
            <Image
              src={userPic}
              alt={userName}
              fill
              className="object-cover"
              sizes="24px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[10px] font-medium text-zinc-400 bg-zinc-600">
              {userName.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <p className="text-xs text-foreground truncate">{userName}</p>
      </div>
    </div>
  );
}

function ExploreShimmerCard() {
  return (
    <div className="flex flex-col gap-1.5 animate-pulse">
      <div className="relative rounded-lg overflow-hidden h-[250px] bg-zinc-200 dark:bg-zinc-800">
        <div className="w-full h-full bg-gradient-to-r from-zinc-200 via-zinc-100 to-zinc-200 dark:from-zinc-800 dark:via-zinc-700 dark:to-zinc-800" />
      </div>
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-zinc-200 dark:bg-zinc-700" />
        <div className="h-3 w-16 rounded bg-zinc-200 dark:bg-zinc-700" />
      </div>
    </div>
  );
}

const EXPLORE_SERVER_ALL = "all";

export function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const exploreServer = searchParams?.get("exploreServer") ?? EXPLORE_SERVER_ALL;
  const serverId = exploreServer === EXPLORE_SERVER_ALL ? null : exploreServer;
  const [reels, setReels] = useState<ReelRecord[]>([]);
  const [pagination, setPagination] = useState<{
    total_pages: number;
    current_page: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const pageRef = useRef(1);

  const fetchReels = useCallback(async (page: number) => {
    if (page === 1) {
      setIsLoading(true);
    } else {
      setIsFetching(true);
    }
    try {
      const token = getBackendToken();
      const data = await getReels(page, token ?? null, serverId);
      const records = data?.Records ?? [];
      setReels((prev) => (page === 1 ? records : [...prev, ...records]));
      if (data?.Pagination) {
        setPagination({
          total_pages: data.Pagination.total_pages,
          current_page: data.Pagination.current_page,
        });
      }
    } catch {
      if (page === 1) setReels([]);
    } finally {
      setIsLoading(false);
      setIsFetching(false);
    }
  }, [serverId]);

  useEffect(() => {
    pageRef.current = 1;
    fetchReels(1);
  }, [fetchReels]);

  useEffect(() => {
    const onRefresh = () => {
      pageRef.current = 1;
      fetchReels(1);
    };
    window.addEventListener("reels-refresh", onRefresh);
    return () => window.removeEventListener("reels-refresh", onRefresh);
  }, [fetchReels]);

  const lastCardRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observerRef.current) observerRef.current.disconnect();
      observerRef.current = null;
      if (
        !node ||
        isFetching ||
        isLoading ||
        !pagination ||
        pageRef.current >= pagination.total_pages
      )
        return;
      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (
            !entry.isIntersecting ||
            isFetching ||
            isLoading ||
            !pagination ||
            pageRef.current >= pagination.total_pages
          )
            return;
          const nextPage = pageRef.current + 1;
          pageRef.current = nextPage;
          fetchReels(nextPage);
        },
        { threshold: 0.1 }
      );
      observerRef.current.observe(node);
    },
    [pagination, isFetching, isLoading, fetchReels]
  );

  useEffect(() => {
    return () => observerRef.current?.disconnect();
  }, []);

  const handleCardClick = useCallback(
    (reel: ReelRecord) => {
      router.push(`/?tab=reels&reel=${reel.social_id}`, { scroll: false });
    },
    [router]
  );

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
              <ExploreReelCard reel={reel} onClick={() => handleCardClick(reel)} />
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
