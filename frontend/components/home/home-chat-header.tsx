"use client";

import { ChatHeaderWrapper } from "@/components/chat/chat-header-wrapper";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { getTabFromSearchParams } from "./main-tabs";
import { ChatHeaderTab } from "@/components/chat/chat-header.model";
import { ReactNode, useEffect, useState } from "react";
import { Plus, Radio } from "lucide-react";
import { useModal } from "@/hooks/use-modal-store";
import { getServers, getBackendToken } from "@/lib/backend-api";

const EXPLORE_SERVER_ALL = "all";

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
  const exploreServer = searchParams?.get("exploreServer") ?? EXPLORE_SERVER_ALL;
  const { onOpen } = useModal();
  const [servers, setServers] = useState<{ id: string; name: string; imageUrl?: string }[]>([]);

  useEffect(() => {
    if (activeTab !== "EXPLORE") return;
    const token = getBackendToken();
    getServers(token).then((data) => {
      const list = Array.isArray(data) ? data : [];
      setServers(list);
    }).catch(() => setServers([]));
  }, [activeTab]);

  const setExploreServer = (serverId: string) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "");
    params.set("tab", "explore");
    if (serverId === EXPLORE_SERVER_ALL) {
      params.delete("exploreServer");
    } else {
      params.set("exploreServer", serverId);
    }
    router.push(`/?${params.toString()}`, { scroll: false });
  };

  const exploreTabs: ChatHeaderTab[] = [
    {
      key: EXPLORE_SERVER_ALL,
      label: "All",
      active: exploreServer === EXPLORE_SERVER_ALL,
      onClick: () => setExploreServer(EXPLORE_SERVER_ALL),
    },
    ...servers.map((s) => ({
      key: s.id,
      label: s.name,
      active: exploreServer === s.id,
      onClick: () => setExploreServer(s.id),
    })),
  ];

  const tabs: ChatHeaderTab[] = activeTab === "REELS" 
    ? [
        {
          active: true,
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
          active: true,
          key: "goLive",
          label: "Go live",
          icon: Radio,
          onClick: () => router.push("/streaming"),
        },
        ...customTabs
      ]
    : activeTab === "EXPLORE"
    ? exploreTabs
    : customTabs;

  return (
    <ChatHeaderWrapper
      name={activeTab}
      type="channel"
      navigationSidebar={navigationSidebar}
      tabs={tabs}
    />
  );
};
