"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { ReelSkeleton } from "./reel-skeleton";
import { ReelsCommentsModal } from "./reels-comments-modal";
import { ReelItem } from "./reel-item";
import { useReelsFeed } from "@/hooks/use-reels-feed";
import type { ReelRecord } from "@/types";

export function ReelsContent() {
  const {
    scrollContainerRef,
    reels,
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
  } = useReelsFeed();

  const [commentModalReel, setCommentModalReel] = useState<ReelRecord | null>(null);
  const [commentModalIndex, setCommentModalIndex] = useState<number | null>(null);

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
            setCommentModalReel((r) =>
              r ? { ...r, total_comments: r.total_comments + 1 } : null
            );
          }
        }}
      />
    </div>
  );
}
