"use client";

import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { useModal } from "@/hooks/use-modal-store";
import { getTabFromSearchParams } from "./main-tabs";
import { OpeningContent } from "./opening-content";
import { ReelsContent } from "./reels-content";

export function MainTabsContent() {
  const searchParams = useSearchParams();
  const activeTab = getTabFromSearchParams(searchParams);
  const { onOpen } = useModal();

  return (
    <div className="flex-1 flex flex-col min-h-0 p-4">
      {activeTab === "OPENING" && <OpeningContent />}
      {activeTab === "STREAM" && (
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
          STREAM
        </div>
      )}
      {activeTab === "REELS" && (
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          <button
            type="button"
            onClick={() => onOpen("uploadReel")}
            className="text-md font-semibold px-3 flex items-center h-12 gap-2 rounded-md hover:bg-muted transition-colors shrink-0"
          >
            <Plus className="h-5 w-5" />
            Добавить шортс
          </button>
          <ReelsContent />
        </div>
      )}
      {activeTab === "EXPLORE" && (
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
          EXPLORE
        </div>
      )}
    </div>
  );
}
