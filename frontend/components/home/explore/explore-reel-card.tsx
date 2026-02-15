"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Heart } from "lucide-react";
import { getVideoUrl, getVideoSrc } from "@/lib/reel-media";
import type { ReelRecord } from "@/types";

interface ExploreReelCardProps {
  reel: ReelRecord;
  onClick: () => void;
}

export function ExploreReelCard({ reel, onClick }: ExploreReelCardProps) {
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
