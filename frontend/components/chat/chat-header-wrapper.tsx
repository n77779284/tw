"use client";

import { ChatHeader } from "./chat-header";
import { ReactNode } from "react";
import { ChatHeaderTab } from "./chat-header.model";

interface ChatHeaderWrapperProps {
  name: string;
  serverId?: string;
  type: "channel" | "conversation";
  imageUrl?: string;
  bannerUrl?: string;
  navigationSidebar?: ReactNode;
  serverSidebar?: ReactNode;
  tabs?: ChatHeaderTab[];
}

export const ChatHeaderWrapper: React.FC<ChatHeaderWrapperProps> = (props) => {
  return (
    <ChatHeader
      {...props}
      navigationSidebar={props.navigationSidebar}
      serverSidebar={props.serverSidebar}
      tabs={props.tabs}
    />
  );
};
