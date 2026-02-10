"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import {
  Volume2,
  VolumeX,
  Play,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Eye,
  Music2,
} from "lucide-react";
import { getReels, likeReel, saveReel, getBackendToken } from "@/lib/backend-api";
import type { ReelRecord } from "@/types";
import { ReelSkeleton } from "./reel-skeleton";
import { ReelsCommentsModal } from "./reels-comments-modal";
import { formatDistanceToNow } from "date-fns";

function getInitials(name: string): string {
  if (!name?.trim()) return "?";
  const parts = String(name).trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return String(name).slice(0, 2).toUpperCase();
}

/** Берём URL видео: original или первый с видео-URL (не превью). */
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

/** URL для <video src>. utfs.io отдаём напрямую (CORS разрешён). Остальное — через прокси. */
function getVideoSrc(url: string | null): string | null {
  if (!url) return null;
  // UploadThing (utfs.io) разрешает загрузку видео с любого origin — используем без прокси
  if (url.includes("utfs.io")) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return `/api/proxy-media?url=${encodeURIComponent(url)}`;
  }
  return url;
}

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
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-background">
      <div
        ref={scrollContainerRef}
        className="reels-scroll h-full min-h-[70vh] overflow-y-auto overflow-x-hidden snap-y snap-mandatory scroll-smooth"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {reels.map((reel, index) => {
          const videoUrl = getVideoUrl(reel);
          return (
            <div
              key={reel.social_id}
              ref={(el) => {
                videoRefs.current[index] = el;
              }}
              data-index={index}
              className="h-full min-h-full w-full snap-start snap-always flex items-center justify-center shrink-0 bg-black"
              style={{ minHeight: "100%" }}
            >
              <div className="relative w-full h-full max-w-[min(400px,100%)] aspect-[9/16] max-h-[100%] bg-black">
                {videoUrl ? (
                  <video
                    key={videoUrl}
                    src={getVideoSrc(videoUrl) ?? undefined}
                    className="absolute inset-0 w-full h-full object-cover"
                    loop
                    playsInline
                    muted={muted}
                    preload="auto"
                    disablePictureInPicture
                    onClick={(e) => {
                      e.stopPropagation();
                      const v = e.currentTarget;
                      if (v.paused) {
                        v.play().catch(() => {});
                        setPlayingIndex(index);
                      } else {
                        v.pause();
                        setPlayingIndex(null);
                      }
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-white/70 text-sm">
                    Нет видео
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMuted((m) => !m);
                  }}
                  className="absolute bottom-20 right-3 z-20 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                  aria-label={muted ? "Включить звук" : "Выключить звук"}
                >
                  {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>

                {playingIndex !== index && (
                  <button
                    type="button"
                    className="absolute inset-0 flex items-center justify-center bg-black/20 z-10"
                    onClick={() => {
                      const video = videoRefs.current[index]?.querySelector("video") as HTMLVideoElement | undefined;
                      if (video) {
                        video.play().catch(() => {});
                        setPlayingIndex(index);
                      }
                    }}
                  >
                    <span className="rounded-full bg-black/50 p-4 flex items-center justify-center">
                      <Play className="h-12 w-12 text-white fill-white" />
                    </span>
                  </button>
                )}

                <div className="absolute bottom-0 left-0 right-0 p-4 pt-16 pb-6 bg-gradient-to-t from-black/95 via-black/40 to-transparent z-10 text-white">
                  <div className="flex items-center gap-2 mb-1">
                    {reel.User?.user_id != null ? (
                      <Link
                        href={`/profile/${reel.User.user_id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-sm font-semibold drop-shadow hover:underline pointer-events-auto"
                      >
                        {reel.User?.user_name ?? "User"}
                      </Link>
                    ) : (
                      <span className="text-sm font-semibold drop-shadow pointer-events-none">{reel.User?.user_name ?? "User"}</span>
                    )}
                    {reel.Music && (
                      <span className="flex items-center gap-1 text-xs text-white/80 truncate max-w-[160px] pointer-events-none">
                        <Music2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">{reel.Music.music_title}</span>
                      </span>
                    )}
                  </div>
                  {reel.social_desc ? (
                    <p className="text-sm line-clamp-2 mb-1 drop-shadow">{reel.social_desc}</p>
                  ) : null}
                  <div className="flex items-center gap-2 text-xs text-white/70">
                    <span>{formatDistanceToNow(new Date(reel.createdAt), { addSuffix: true })}</span>
                    {reel.location ? (
                      <>
                        <span>·</span>
                        <span className="truncate max-w-[180px]">{reel.location}</span>
                      </>
                    ) : null}
                  </div>
                </div>

                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex flex-col gap-5 z-20 pointer-events-auto">
                  <div className="flex flex-col items-center gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLike(reel, index);
                      }}
                      disabled={!!actionLoading.like}
                      className="rounded-full bg-white/10 p-2.5 hover:bg-white/20 disabled:opacity-60"
                      aria-label="Нравится"
                    >
                      <Heart
                        className={`h-7 w-7 ${reel.isLiked ? "fill-red-500 text-red-500" : "text-white"}`}
                      />
                    </button>
                    <span className="text-xs text-white/90">{reel.total_likes}</span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCommentModalReel(reel);
                        setCommentModalIndex(index);
                      }}
                      className="rounded-full bg-white/10 p-2.5 hover:bg-white/20"
                      aria-label="Комментарии"
                    >
                      <MessageCircle className="h-7 w-7 text-white" />
                    </button>
                    <span className="text-xs text-white/90">{reel.total_comments}</span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleShare(reel);
                      }}
                      className="rounded-full bg-white/10 p-2.5 hover:bg-white/20"
                      aria-label="Поделиться"
                    >
                      <Share2 className="h-7 w-7 text-white" />
                    </button>
                    <span className="text-xs text-white/90">{reel.total_shares}</span>
                  </div>
                  <div className="flex flex-col items-center gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSave(reel, index);
                      }}
                      disabled={!!actionLoading.save}
                      className="rounded-full bg-white/10 p-2.5 hover:bg-white/20 disabled:opacity-60"
                      aria-label="В закладки"
                    >
                      <Bookmark
                        className={`h-7 w-7 ${reel.isSaved ? "fill-white text-white" : "text-white"}`}
                      />
                    </button>
                    <span className="text-xs text-white/90">{reel.total_saves}</span>
                  </div>
                  {reel.User?.user_id != null ? (
                    <Link
                      href={`/profile/${reel.User.user_id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-1 rounded-full overflow-hidden border-2 border-white/50 size-11 shrink-0 w-11 h-11 ring-2 ring-black/30 flex items-center justify-center bg-white/20 text-white font-semibold text-sm relative"
                    >
                      <span className="w-full h-full flex items-center justify-center text-sm font-semibold absolute inset-0">
                        {getInitials(reel.User?.user_name ?? "?")}
                      </span>
                      {reel.User?.profile_pic ? (
                        <img
                          src={reel.User.profile_pic}
                          alt={reel.User.user_name}
                          width={44}
                          height={44}
                          className="object-cover w-full h-full relative z-10"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : null}
                    </Link>
                  ) : (
                    <span className="mt-1 rounded-full overflow-hidden border-2 border-white/50 size-11 shrink-0 w-11 h-11 ring-2 ring-black/30 flex items-center justify-center bg-white/20 text-white font-semibold text-sm">
                      {getInitials(reel.User?.user_name ?? "?")}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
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
