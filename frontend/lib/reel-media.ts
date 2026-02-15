import type { ReelRecord } from "@/types";

/** Returns video URL from reel: original media or first video-like media. */
export function getVideoUrl(reel: ReelRecord): string | null {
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

/** URL for <video src>. utfs.io direct; other origins via proxy. */
export function getVideoSrc(url: string | null): string | null {
  if (!url) return null;
  if (url.includes("utfs.io")) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return `/api/proxy-media?url=${encodeURIComponent(url)}`;
  }
  return url;
}
