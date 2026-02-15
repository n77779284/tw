"use client";

import { useEffect, useState } from "react";
import { LiveKitRoom, VideoConference } from "@livekit/components-react";

import "@livekit/components-styles";
import type { Channel } from "@/types";
import { Loader2 } from "lucide-react";

interface MediaRoomProps {
  chatId: string;
  video: boolean;
  audio: boolean;
  userName?: string;
}

export const MediaRoom: React.FC<MediaRoomProps> = ({
  chatId,
  video,
  audio,
  userName = "User",
}) => {
  const [token, setToken] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch(
          `/api/livekit?room=${chatId}&username=${userName}`
        );
        const data = await response.json();
        setToken(data.token);
      } catch (error) {
        console.log(error);
      }
    })();
  }, [chatId, userName]);

  if (token === "") {
    return (
      <div className="flex flex-col flex-1 min-h-0 justify-center items-center">
        <Loader2 className="h-7 w-7 text-zinc-500 animate-spin my-4" />
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="media-room-container flex-1 min-h-0 flex flex-col overflow-hidden w-full">
      <LiveKitRoom
        data-lk-theme="default"
        serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
        token={token}
        connect={true}
        audio={audio}
        video={video}
        className="flex-1 min-h-0 flex flex-col overflow-hidden w-full"
      >
        <VideoConference />
      </LiveKitRoom>
    </div>
  );
};
