"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { cn } from "@/lib/utils";
import { Home, Radio, Film, Compass } from "lucide-react";

export const TABS = ["OPENING", "STREAM", "REELS", "EXPLORE"] as const;
export type MainTab = (typeof TABS)[number];

const DEFAULT_TAB: MainTab = "OPENING";

const tabIcons: Record<MainTab, React.ComponentType<{ className?: string }>> = {
  OPENING: Home,
  STREAM: Radio,
  REELS: Film,
  EXPLORE: Compass,
};

export function getTabFromSearchParams(searchParams: URLSearchParams | null): MainTab {
  const tab = searchParams?.get("tab")?.toUpperCase();
  if (tab && TABS.includes(tab as MainTab)) return tab as MainTab;
  return DEFAULT_TAB;
}

export function MainTabs() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = getTabFromSearchParams(searchParams);

  const setTab = useCallback(
    (tab: MainTab) => {
      const params = new URLSearchParams(searchParams?.toString() ?? "");
      if (tab === DEFAULT_TAB) {
        params.delete("tab");
      } else {
        params.set("tab", tab.toLowerCase());
      }
      const query = params.toString();
      router.push(query ? `/?${query}` : "/", { scroll: false });
    },
    [router, searchParams]
  );

  return (
    <div className="flex flex-col gap-0 px-2 pt-2">
      {TABS.map((tab) => {
        const Icon = tabIcons[tab];
        return (
          <button
            key={tab}
            type="button"
            onClick={() => setTab(tab)}
            className={cn(
              "group px-2 py-2 rounded-md flex items-center gap-x-2 w-full hover:bg-zinc-700/10 dark:hover:bg-zinc-700/10 transition mb-1",
              activeTab === tab && "bg-zinc-700/20 dark:bg-zinc-700"
            )}
          >
            <Icon className="flex-shrink-0 h-5 w-5 text-zinc-500 dark:text-zinc-400" />
            <p
              className={cn(
                "line-clamp-1 font-semibold text-sm text-zinc-500 group-hover:text-zinc-600 dark:text-zinc-400 dark:group-hover:text-zinc-300 transition",
                activeTab === tab &&
                  "text-primary dark:text-zinc-200 dark:group-hover:text-white"
              )}
            >
              {tab}
            </p>
          </button>
        );
      })}
    </div>
  );
}
