"use client";

import { useState } from "react";
import Image from "next/image";

import { Skeleton } from "@/components/ui/skeleton";
import { LiveBadge } from "./live-badge";
import { UserAvatar } from "./user-avatar";

interface ThumbnailProps {
  src: string | null;
  fallback: string;
  isLive: boolean;
  username: string;
}

export const Thumbnail = ({
  src,
  fallback,
  isLive,
  username,
}: ThumbnailProps) => {
  const [imgError, setImgError] = useState(false);
  const [fallbackImgError, setFallbackImgError] = useState(false);
  const hasThumbnail = Boolean(src != null && String(src).trim().length > 0);
  const showThumbnail = hasThumbnail && !imgError;
  const showFallbackImage = !showThumbnail && fallback && !fallbackImgError;

  let content;

  if (showThumbnail) {
    content = (
      <Image
        src={src!}
        fill
        alt="Stream thumbnail"
        className="object-cover transition-transform group-hover:translate-x-2 group-hover:-translate-y-2 rounded-md"
        sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
        onError={() => setImgError(true)}
        unoptimized
      />
    );
  } else if (showFallbackImage) {
    content = (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={fallback}
        alt="Stream preview"
        className="object-cover transition-transform group-hover:translate-x-2 group-hover:-translate-y-2 rounded-md absolute inset-0 w-full h-full"
        onError={() => setFallbackImgError(true)}
      />
    );
  } else {
    content = (
      <div className="bg-background flex flex-col items-center justify-center gap-y-4 h-full w-full transition-transform group-hover:translate-x-2 group-hover:-translate-y-2 rounded-md">
        <UserAvatar
          size="lg"
          showBadge
          username={username}
          imageUrl={fallback}
          isLive={isLive}
        />
      </div>
    );
  }

  return (
    <div className="group aspect-video relative rounded-md cursor-pointer">
      <div className="rounded-md absolute inset-0 bg-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center" />
      {content}
      {isLive && (showThumbnail || showFallbackImage) && (
        <div className="absolute top-2 left-2 group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform z-10">
          <LiveBadge />
        </div>
      )}
    </div>
  );
};

export const ThumbnailSkeleton = () => {
  return (
    <div className="group aspect-video relative rounded-xl cursor-pointer">
      <Skeleton className="h-full w-full" />
    </div>
  );
};
