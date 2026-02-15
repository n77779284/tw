"use client";

import { LiveKitRoom } from "@livekit/components-react";

import { cn } from "@/lib/utils";
import { useChatSidebar } from "@/store/use-chat-sidebar";
import { useViewerToken } from "@/hooks/use-viewer-token";
import type { TwitchStream, StreamUser } from "@/lib/backend-api";

import { Video, VideoSkeleton } from "./video";
import { Chat, ChatSkeleton } from "./chat";
import { ChatToggle } from "./chat-toggle";
import { Header, HeaderSkeleton } from "./header";
import { AboutCard } from "./about-card";

interface StreamPlayerProps {
  user: StreamUser;
  stream: TwitchStream;
  isFollowing: boolean;
}

export const StreamPlayer = ({
  user,
  stream,
  isFollowing,
}: StreamPlayerProps) => {
  const { token, name, identity } = useViewerToken(user.user_id);
  const { collapsed } = useChatSidebar((state) => state);

  // Show player as soon as we have a token; name/identity have fallbacks in useViewerToken
  if (!token) {
    return <StreamPlayerSkeleton />;
  }
  const displayName = name || "Viewer";
  const displayIdentity = identity || `viewer-${user.user_id}-${Date.now()}`;

  return (
    <>
      {collapsed && (
        <div className="hidden lg:block fixed top-[100px] right-2 z-50">
          <ChatToggle />
        </div>
      )}
      <LiveKitRoom
        token={token}
        serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
        className={cn(
          "grid grid-cols-1 lg:gap-y-0 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-6 h-full",
          collapsed && "lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-2"
        )}
      >
        <div className="space-y-4 col-span-1 lg:col-span-2 xl:col-span-2 2xl:col-span-5 lg:overflow-y-auto hidden-scrollbar pb-10">
          <Video
            hostName={user.user_name}
            hostIdentity={String(user.user_id)}
          />
          <Header
            hostName={user.user_name}
            hostIdentity={String(user.user_id)}
            hostUserId={user.user_id}
            viewerIdentity={identity}
            imageUrl={user.profile_pic}
            isFollowing={isFollowing}
            name={stream.title}
          />
          <AboutCard
            hostName={user.user_name}
            bio={user.bio}
            followedByCount={user.followersCount || 0}
          />
        </div>
        <div className={cn("col-span-1", collapsed && "hidden")}>
          <Chat
            viewerName={displayName}
            hostName={user.user_name}
            hostIdentity={String(user.user_id)}
            isFollowing={isFollowing}
            isChatEnabled={stream.is_chat_enabled}
            isChatDelayed={stream.is_chat_delayed}
            isChatFollowersOnly={stream.is_chat_followers_only}
          />
        </div>
      </LiveKitRoom>
    </>
  );
};

export const StreamPlayerSkeleton = () => {
  return (
    <div className="grid grid-cols-1 lg:gap-y-0 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-6 h-full">
      <div className="space-y-4 col-span-1 lg:col-span-2 xl:col-span-2 2xl:col-span-5 lg:overflow-y-auto hidden-scrollbar pb-10">
        <VideoSkeleton />
        <HeaderSkeleton />
      </div>
      <div className="col-span-1 bg-background">
        <ChatSkeleton />
      </div>
    </div>
  );
};
