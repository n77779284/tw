"use client";

import { toast } from "sonner";
import { useTransition } from "react";

import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { updateMyStream, type TwitchStream } from "@/lib/backend-api";

interface ChatSettingsProps {
  stream: TwitchStream;
  onUpdate: () => void;
}

export const ChatSettings = ({ stream, onUpdate }: ChatSettingsProps) => {
  const [isPending, startTransition] = useTransition();

  const onChange = async (
    field: "is_chat_enabled" | "is_chat_delayed" | "is_chat_followers_only",
    value: boolean
  ) => {
    startTransition(async () => {
      try {
        await updateMyStream({ [field]: value });
        toast.success("Chat settings updated");
        onUpdate();
      } catch {
        toast.error("Something went wrong");
      }
    });
  };

  return (
    <div className="rounded-xl bg-muted p-6 space-y-4">
      <h3 className="font-semibold text-lg">Chat Settings</h3>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="font-medium">Enable chat</p>
            <p className="text-sm text-muted-foreground">
              Allow viewers to send messages
            </p>
          </div>
          <Switch
            disabled={isPending}
            checked={stream.is_chat_enabled}
            onCheckedChange={(checked) => onChange("is_chat_enabled", checked)}
          />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="font-medium">Slow mode</p>
            <p className="text-sm text-muted-foreground">
              Delay messages by 3 seconds
            </p>
          </div>
          <Switch
            disabled={isPending || !stream.is_chat_enabled}
            checked={stream.is_chat_delayed}
            onCheckedChange={(checked) => onChange("is_chat_delayed", checked)}
          />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="font-medium">Followers only</p>
            <p className="text-sm text-muted-foreground">
              Only followers can chat
            </p>
          </div>
          <Switch
            disabled={isPending || !stream.is_chat_enabled}
            checked={stream.is_chat_followers_only}
            onCheckedChange={(checked) =>
              onChange("is_chat_followers_only", checked)
            }
          />
        </div>
      </div>
    </div>
  );
};

export const ChatSettingsSkeleton = () => {
  return (
    <div className="rounded-xl bg-muted p-6 space-y-4">
      <Skeleton className="h-6 w-32" />
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-6 w-12 rounded-full" />
        </div>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-6 w-12 rounded-full" />
        </div>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-40" />
          </div>
          <Skeleton className="h-6 w-12 rounded-full" />
        </div>
      </div>
    </div>
  );
};
