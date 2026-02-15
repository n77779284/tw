"use client";

import { Hash } from "lucide-react";
import { MobileToggle } from "../mobile-toggel";
import { UserAvtar } from "../user-avtar";
import { ChatVideoButton } from "./chat-video-button";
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
              <Hash className="h-6 w-6 text-zinc-500 dark:text-zinc-400shrink-0" />
            ))}
          <p className="font-semibold text-md text-black dark:text-white truncate">
            {name}
          </p>
        </div>
        <div className="flex items-center gap-x-2">
          {tabs.map((tab) => {
            const tabKey = tab.key || tab.label;
            const isActive = tab.active ?? false;
            const baseClasses =
              "text-md font-semibold px-2 flex items-center h-8 gap-2 rounded-md transition-colors shrink-0";
            const activeClasses = isActive
              ? "bg-emerald-500 text-white hover:bg-emerald-600"
              : "bg-zinc-200 dark:bg-zinc-600 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-500";
            const disabledClasses = tab.disabled
              ? "opacity-50 cursor-not-allowed"
              : "";
            const customClasses = tab.className || "";

            return (
              <button
                key={tabKey}
                onClick={tab.onClick}
                disabled={tab.disabled}
                className={`${baseClasses} ${activeClasses} ${disabledClasses} ${customClasses}`.trim()}
              >
                {tab.customIcon ||
                  (tab.icon && <tab.icon className="h-5 w-5" />)}
                {tab.label}
              </button>
            );
          })}
        </div>
        <div className="ml-auto flex items-center">
          {type === "conversation" && <ChatVideoButton />}
        </div>
      </div>
    </div>
  );
};
