"use client";

import { Hash } from "lucide-react";
import { MobileToggle } from "../mobile-toggle";
import { UserAvtar } from "../user-avtar";
import { ChatVideoButton } from "./chat-video-button";
import { ChatHeaderTabs } from "./chat-header-tabs";
import { ChatHeaderTab } from "./chat-header.model";
import { ReactNode } from "react";

interface ChatHeaderProps {
  name: string;
  serverId?: string;
  type: "channel" | "conversation";
  imageUrl?: string;
  bannerUrl?: string;
  tabs?: ChatHeaderTab[];
  navigationSidebar?: ReactNode;
  serverSidebar?: ReactNode;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  name,
  serverId = "",
  type,
  imageUrl,
  bannerUrl,
  tabs = [],
  navigationSidebar,
  serverSidebar,
}) => {
  return (
    <div className="flex flex-col border-neutral-200 dark:border-neutral-800 border-b-2">
      {type === "channel" && bannerUrl && (
        <div className="w-full h-20 md:h-28 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
          <img
            src={bannerUrl}
            alt=""
            className="w-full h-full object-cover object-center"
          />
        </div>
      )}
      <div className="text-md font-semibold px-3 flex items-center h-12 gap-3">
        <MobileToggle
          serverId={serverId}
          navigationSidebar={navigationSidebar}
          serverSidebar={serverSidebar}
        />
        {type === "conversation" && (
          <UserAvtar
            src={imageUrl}
            className="w-5 h-5 text-zinc-500 dark:text-zinc-400 mr-2"
          />
        )}
        <div className="flex items-center gap-x-2">
          {type === "channel" &&
            (imageUrl ? (
              <div className="w-6 h-6 rounded-full overflow-hidden mr-2 shrink-0 bg-zinc-300 dark:bg-zinc-600">
                <img
                  src={imageUrl}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <Hash className="h-6 w-6 text-zinc-500 dark:text-zinc-400 shrink-0" />
            ))}
          <p className="font-semibold text-md text-black dark:text-white truncate">
            {name}
          </p>
        </div>
        <ChatHeaderTabs tabs={tabs} />
        <div className="ml-auto flex items-center">
          {type === "conversation" && <ChatVideoButton />}
        </div>
      </div>
    </div>
  );
};
