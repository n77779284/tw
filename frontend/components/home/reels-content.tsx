"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Eye } from "lucide-react";
import { getReels, likeReel, saveReel, getBackendToken } from "@/lib/backend-api";
import type { ReelRecord } from "@/types";
import { ReelSkeleton } from "./reel-skeleton";
import { ReelsCommentsModal } from "./reels-comments-modal";
import { ReelItem } from "./reel-item";

export function ReelsContent() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const videoRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [reels, setReels] = useState<ReelRecord[]>([]);
  const [pagination, setPagination] = useState<{ total_pages: number; current_page: number } | null>(null);
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [muted, setMuted] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<{ like?: number; save?: number }>({});
  const [commentModalReel, setCommentModalReel] = useState<ReelRecord | null>(null);
  const [commentModalIndex, setCommentModalIndex] = useState<number | null>(null);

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
        await likeReel(reel.social_id, reel.User.user_id, token);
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
    const url = typeof window !== "undefined" ? `${window.location.origin}/?reel=${reel.social_id}` : "";
    const text = reel.social_desc ? `${reel.social_desc.slice(0, 100)}...` : "Reel";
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
      setReels((prev) => (page === 1 ? (data?.Records ?? []) : [...prev, ...(data?.Records ?? [])]));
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

  if (isLoading && reels.length === 0) {
    return (
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        <div className="h-full flex flex-col gap-0">
          {[1, 2].map((idx) => (
            <ReelSkeleton key={idx} />
          ))}
        </div>
      </div>
    );
  }

  if (!isLoading && reels.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 py-16 text-muted-foreground min-h-0">
        <Eye className="h-10 w-10" />
        <p className="text-sm font-medium text-foreground">Нет рилсов</p>
        <p className="text-xs text-center max-w-[280px]">
          Пока нет коротких видео. Подпишитесь на пользователей или загрузите свой рил.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      <div
        ref={scrollContainerRef}
        className="reels-scroll h-full min-h-[70vh] overflow-y-auto overflow-x-hidden snap-y snap-mandatory scroll-smooth"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {reels.map((reel, index) => (
          <ReelItem
            key={reel.social_id}
            reel={reel}
            index={index}
            videoRef={(el) => {
              videoRefs.current[index] = el;
            }}
            muted={muted}
            onMuteToggle={() => setMuted((m) => !m)}
            isPlaying={playingIndex === index}
            onPlayToggle={() => setPlayingIndex(playingIndex === index ? null : index)}
            onLike={() => handleLike(reel, index)}
            onSave={() => handleSave(reel, index)}
            onShare={() => handleShare(reel)}
            onCommentClick={() => {
              setCommentModalReel(reel);
              setCommentModalIndex(index);
            }}
            actionLoading={actionLoading}
          />
        ))}
      </div>

      <ReelsCommentsModal
        reel={commentModalReel}
        onClose={() => {
          setCommentModalReel(null);
          setCommentModalIndex(null);
        }}
        onCommentAdded={() => {
          if (commentModalReel != null && commentModalIndex != null) {
            updateReel(commentModalIndex, {
              total_comments: commentModalReel.total_comments + 1,
            });
            setCommentModalReel((r) => (r ? { ...r, total_comments: r.total_comments + 1 } : null));
          }
        }}
      />
    </div>
  );
}
