"use client";

import { ChatHeaderTab } from "./chat-header.model";
import { cn } from "@/lib/utils";

interface ChatHeaderTabsProps {
  tabs: ChatHeaderTab[];
}

export function ChatHeaderTabs({ tabs }: ChatHeaderTabsProps) {
  if (tabs.length === 0) return null;

  return (
    <div className="flex items-center gap-x-2">
      {tabs.map((tab) => {
        const tabKey = tab.key || tab.label;
        const isActive = tab.active ?? false;
        return (
          <button
            key={tabKey}
            onClick={tab.onClick}
            disabled={tab.disabled}
            className={cn(
              "text-md font-semibold px-2 flex items-center h-8 gap-2 rounded-md transition-colors shrink-0",
              isActive
                ? "bg-emerald-500 text-white hover:bg-emerald-600"
                : "bg-zinc-200 dark:bg-zinc-600 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-500",
              tab.disabled && "opacity-50 cursor-not-allowed",
              tab.className
            )}
          >
            {tab.customIcon ?? (tab.icon && <tab.icon className="h-5 w-5" />)}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
