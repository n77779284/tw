"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { Participant, Track } from "livekit-client";
import { useTracks } from "@livekit/components-react";
import { useEventListener } from "usehooks-ts";

import { VolumeControl } from "./volume-control";
import { FullscreenControl } from "./fullscreen-control";

const THUMBNAIL_INTERVAL_MS = 8000; // capture every 8s for card preview
const THUMBNAIL_FIRST_DELAY_MS = 1500; // first frame after video has frames

interface LiveVideoProps {
  participant: Participant;
  hostName: string;
}

export const LiveVideo = ({ participant, hostName }: LiveVideoProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [volume, setVolume] = useState(0);

  const onVolumeChange = (value: number) => {
    setVolume(+value);
    if (videoRef?.current) {
      videoRef.current.muted = value === 0;
      videoRef.current.volume = +value * 0.01;
    }
  };

  const toggleMute = () => {
    const isMuted = volume === 0;

    setVolume(isMuted ? 50 : 0);

    if (videoRef?.current) {
      videoRef.current.muted = !isMuted;
      videoRef.current.volume = isMuted ? 0.5 : 0;
    }
  };

  useEffect(() => {
    onVolumeChange(0);
  }, []);

  const toggleFullscreen = () => {
    if (isFullscreen) {
      document.exitFullscreen();
    } else if (wrapperRef?.current) {
      wrapperRef.current.requestFullscreen();
    }
  };

  const handleFullscreenChange = () => {
    const isCurrentlyFullscreen = document.fullscreenElement !== null;
    setIsFullscreen(isCurrentlyFullscreen);
  };

  useEventListener("fullscreenchange", handleFullscreenChange, wrapperRef);

  useTracks([Track.Source.Camera, Track.Source.Microphone])
    .filter((track) => track.participant.identity === participant.identity)
    .forEach((track) => {
      if (videoRef.current) {
        track.publication.track?.attach(videoRef.current);
      }
    });

  const uploadThumbnail = useCallback(async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    try {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
        async (blob) => {
          if (!blob) return;
          const form = new FormData();
          form.append("thumbnail", blob, "thumb.jpg");
          const res = await fetch(
            `/api/twitch-stream/stream/${encodeURIComponent(hostName)}/thumbnail`,
            {
              method: "POST",
              credentials: "include",
              body: form,
            }
          );
          if (!res.ok) {
            console.warn("[stream thumbnail] upload failed:", res.status);
          }
        },
        "image/jpeg",
        0.85
      );
    } catch (e) {
      console.warn("[stream thumbnail] capture failed:", e);
    }
  }, [hostName]);

  useEffect(() => {
    const id = setInterval(uploadThumbnail, THUMBNAIL_INTERVAL_MS);
    const first = setTimeout(uploadThumbnail, THUMBNAIL_FIRST_DELAY_MS);
    return () => {
      clearInterval(id);
      clearTimeout(first);
    };
  }, [uploadThumbnail]);

  return (
    <div ref={wrapperRef} className="relative h-full flex">
      <video ref={videoRef} width="100%" />
      <div className="absolute top-0 h-full w-full opacity-0 hover:opacity-100 hover:transition-all">
        <div className="absolute bottom-0 flex h-14 w-full items-center justify-between bg-gradient-to-r from-neutral-900 px-4">
          <VolumeControl
            onChange={onVolumeChange}
            value={volume}
            onToggle={toggleMute}
          />
          <FullscreenControl
            isFullscreen={isFullscreen}
            onToggle={toggleFullscreen}
          />
        </div>
      </div>
    </div>
  );
};
