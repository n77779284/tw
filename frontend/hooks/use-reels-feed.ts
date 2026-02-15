"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getReels, likeReel, saveReel, getBackendToken } from "@/lib/backend-api";
import type { ReelRecord } from "@/types";

interface Pagination {
  total_pages: number;
  current_page: number;
}

export function useReelsFeed() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const videoRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [reels, setReels] = useState<ReelRecord[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<{ like?: number; save?: number }>({});

  const updateReel = useCallback((index: number, patch: Partial<ReelRecord>) => {
    setReels((prev) => {
      const next = [...prev];
      if (next[index]) next[index] = { ...next[index], ...patch };
      return next;
    });
  }, []);

  const handleLike = useCallback(
    async (reel: ReelRecord, index: number) => {
      const token = getBackendToken();
      if (!token) return;
      setActionLoading((l) => ({ ...l, like: reel.social_id }));
      try {
        await likeReel(reel.social_id, reel.User?.user_id ?? 0, token);
        updateReel(index, {
          isLiked: !reel.isLiked,
          total_likes: reel.total_likes + (reel.isLiked ? -1 : 1),
        });
      } catch {
        // keep state unchanged
      } finally {
        setActionLoading((l) => ({ ...l, like: undefined }));
      }
    },
    [updateReel]
  );

  const handleSave = useCallback(
    async (reel: ReelRecord, index: number) => {
      const token = getBackendToken();
      if (!token) return;
      setActionLoading((l) => ({ ...l, save: reel.social_id }));
      try {
        await saveReel(reel.social_id, token);
        updateReel(index, {
          isSaved: !reel.isSaved,
          total_saves: reel.total_saves + (reel.isSaved ? -1 : 1),
        });
      } catch {
        // keep state unchanged
      } finally {
        setActionLoading((l) => ({ ...l, save: undefined }));
      }
    },
    [updateReel]
  );

  const handleShare = useCallback(async (reel: ReelRecord) => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/?reel=${reel.social_id}`
        : "";
    const text = reel.social_desc
      ? `${reel.social_desc.slice(0, 100)}...`
      : "Reel";
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "Reel", text, url });
      } else {
        await navigator.clipboard?.writeText(url);
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchReels = useCallback(async (page = 1) => {
    setIsLoading(true);
    try {
      const data = await getReels(page);
      setReels((prev) =>
        page === 1 ? (data?.Records ?? []) : [...prev, ...(data?.Records ?? [])]
      );
      if (data?.Pagination) {
        setPagination({
          total_pages: data.Pagination.total_pages,
          current_page: data.Pagination.current_page,
        });
      }
    } catch {
      setReels((prev) => (page === 1 ? [] : prev));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReels(1);
  }, [fetchReels]);

  useEffect(() => {
    const onRefresh = () => fetchReels(1);
    window.addEventListener("reels-refresh", onRefresh);
    return () => window.removeEventListener("reels-refresh", onRefresh);
  }, [fetchReels]);

  const observeReels = useCallback(() => {
    if (observerRef.current) observerRef.current.disconnect();
    const container = scrollContainerRef.current;
    if (!container) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = Number(entry.target.getAttribute("data-index"));
          const video = entry.target.querySelector("video") as HTMLVideoElement | null;
          if (entry.isIntersecting) {
            setPlayingIndex(index);
            if (video) {
              video.muted = muted;
              video.play().catch(() => {});
            }
            if (
              index >= reels.length - 2 &&
              pagination &&
              pagination.current_page < pagination.total_pages &&
              !isLoading
            ) {
              fetchReels(pagination.current_page + 1);
            }
          } else {
            video?.pause();
          }
        });
      },
      { root: container, rootMargin: "0px", threshold: 0.6 }
    );

    videoRefs.current.forEach((ref) => {
      if (ref) observerRef.current?.observe(ref);
    });
  }, [reels, pagination, isLoading, fetchReels, muted]);

  useEffect(() => {
    observeReels();
    return () => observerRef.current?.disconnect();
  }, [reels, observeReels]);

  useEffect(() => {
    videoRefs.current.forEach((ref) => {
      const video = ref?.querySelector("video") as HTMLVideoElement | null;
      if (video) video.muted = muted;
    });
  }, [muted, reels]);

  return {
    scrollContainerRef,
    reels,
    pagination,
    playingIndex,
    muted,
    isLoading,
    actionLoading,
    videoRefs,
    setPlayingIndex,
    setMuted,
    updateReel,
    handleLike,
    handleSave,
    handleShare,
  };
}
