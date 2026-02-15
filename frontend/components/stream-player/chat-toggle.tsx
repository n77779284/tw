"use client";

import {
  ArrowLeftFromLine,
  ArrowRightFromLine,
  PanelBottomClose,
  PanelBottomOpen,
} from "lucide-react";
import { useMediaQuery } from "usehooks-ts";

import { Hint } from "@/components/stream/hint";
import { Button } from "@/components/ui/button";
import { useChatSidebar } from "@/store/use-chat-sidebar";
import { cn } from "@/lib/utils";

interface ChatToggleProps {
  /** Когда true — контрастная кнопка поверх видео (чат свёрнут) */
  floating?: boolean;
}

export const ChatToggle = ({ floating }: ChatToggleProps) => {
  const isMobile = useMediaQuery("(max-width: 1024px)");
  const { collapsed, onExpand, onCollapse } = useChatSidebar((state) => state);

  // На мобильных чат снизу — иконки «скрыть/показать панель снизу»
  const Icon = isMobile
    ? collapsed
      ? PanelBottomOpen
      : PanelBottomClose
    : collapsed
      ? ArrowLeftFromLine
      : ArrowRightFromLine;

  const onToggle = () => {
    if (collapsed) {
      onExpand();
    } else {
      onCollapse();
    }
  };

  const label = collapsed ? "Развернуть чат" : "Свернуть чат";

  return (
    <Hint label={label} side="left" asChild>
      <Button
        onClick={onToggle}
        variant="ghost"
        size="sm"
        className={cn(
          "h-auto p-2",
          floating
            ? "bg-black/60 text-white hover:bg-black/80 border border-white/20 shadow-lg"
            : "hover:bg-white/10 hover:text-primary bg-transparent"
        )}
      >
        <Icon className="h-4 w-4" />
      </Button>
    </Hint>
  );
};
