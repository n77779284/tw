"use client";

import { ChatHeaderWrapper } from "@/components/chat/chat-header-wrapper";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { getTabFromSearchParams } from "./main-tabs";
import { ChatHeaderTab } from "@/components/chat/chat-header.model";
import { ReactNode } from "react";
import { Plus, Radio } from "lucide-react";
import { useModal } from "@/hooks/use-modal-store";

interface HomeChatHeaderProps {
  navigationSidebar?: ReactNode;
  /** Дополнительные кастомные табы */
  customTabs?: ChatHeaderTab[];
}

export const HomeChatHeader: React.FC<HomeChatHeaderProps> = ({ 
  navigationSidebar,
  customTabs = []
}) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = getTabFromSearchParams(searchParams);
  const { onOpen } = useModal();

  const tabs: ChatHeaderTab[] = activeTab === "REELS" 
    ? [
        {
          key: "upload",
          label: "Upload",
          icon: Plus,
          onClick: () => onOpen("uploadReel"),
        },
        ...customTabs
      ]
    : activeTab === "STREAM"
    ? [
        {
          key: "goLive",
          label: "Go live",
          icon: Radio,
          onClick: () => router.push("/streaming"),
        },
        ...customTabs
      ]
    : customTabs;

  return (
    <ChatHeaderWrapper
      name="General Chat"
      type="channel"
      navigationSidebar={navigationSidebar}
      tabs={tabs}
    />
  );
};
