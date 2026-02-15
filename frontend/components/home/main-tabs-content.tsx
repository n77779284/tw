"use client";

import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { useModal } from "@/hooks/use-modal-store";
import { getTabFromSearchParams } from "./main-tabs";
import { OpeningContent } from "./opening-content";
import { ReelsContent } from "./reels-content";
import { StreamsContent } from "./streams-content";
import { ExploreContent } from "./explore-content";

export function MainTabsContent() {
  const searchParams = useSearchParams();
  const activeTab = getTabFromSearchParams(searchParams);

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4">
      {activeTab === "OPENING" && <OpeningContent />}
      {activeTab === "STREAM" && (
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          <StreamsContent />
        </div>
      )}
      {activeTab === "REELS" && (
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          <ReelsContent />
        </div>
      )}
      {activeTab === "EXPLORE" && (
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          <ExploreContent />
        </div>
      )}
    </div>
  );
}
