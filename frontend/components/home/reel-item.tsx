"use client";

import React from "react";
import Link from "next/link";
import {
  Volume2,
  VolumeX,
  Play,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Music2,
} from "lucide-react";
import type { ReelRecord } from "@/types";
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

interface ReelItemProps {
  reel: ReelRecord;
  index: number;
  videoRef: (el: HTMLDivElement | null) => void;
  muted: boolean;
  onMuteToggle: () => void;
  isPlaying: boolean;
  onPlayToggle: () => void;
  onLike: () => void;
  onSave: () => void;
  onShare: () => void;
  onCommentClick: () => void;
  actionLoading?: { like?: number; save?: number };
}

export function ReelItem({
  reel,
  index,
  videoRef,
  muted,
  onMuteToggle,
  isPlaying,
  onPlayToggle,
  onLike,
  onSave,
  onShare,
  onCommentClick,
  actionLoading,
}: ReelItemProps) {
  const videoUrl = getVideoUrl(reel);

  return (
    <div
      ref={videoRef}
      data-index={index}
      className="h-full min-h-full w-full snap-start snap-always flex items-center justify-center shrink-0"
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
                onPlayToggle();
              } else {
                v.pause();
                onPlayToggle();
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
            onMuteToggle();
          }}
          className="absolute bottom-20 right-3 z-20 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
          aria-label={muted ? "Включить звук" : "Выключить звук"}
        >
          {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
        </button>

        {!isPlaying && (
          <button
            type="button"
            className="absolute inset-0 flex items-center justify-center bg-black/20 z-10"
            onClick={(e) => {
              e.stopPropagation();
              const video = e.currentTarget.parentElement?.querySelector("video") as HTMLVideoElement | undefined;
              if (video) {
                video.play().catch(() => {});
                onPlayToggle();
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
              <span className="text-sm font-semibold drop-shadow pointer-events-none">
                {reel.User?.user_name ?? "User"}
              </span>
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
                onLike();
              }}
              disabled={actionLoading?.like === reel.social_id}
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
                onCommentClick();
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
                onShare();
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
                onSave();
              }}
              disabled={actionLoading?.save === reel.social_id}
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
}
