"use client";

import { toast } from "sonner";
import { Heart } from "lucide-react";
import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { followUnfollow, getBackendToken } from "@/lib/backend-api";

interface ActionsProps {
  hostUserId: number;
  isFollowing: boolean;
  isHost: boolean;
}

export const Actions = ({
  hostUserId,
  isFollowing,
  isHost,
}: ActionsProps) => {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const token = getBackendToken();

  const handleFollow = () => {
    startTransition(async () => {
      try {
        await followUnfollow(hostUserId);
        toast.success(isFollowing ? "Unfollowed" : "Following");
        router.refresh();
      } catch {
        toast.error("Something went wrong");
      }
    });
  };

  const toggleFollow = () => {
    if (!token) {
      return router.push("/sign-in");
    }

    if (isHost) return;

    handleFollow();
  };

  return (
    <Button
      disabled={isPending || isHost}
      onClick={toggleFollow}
      variant="default"
      size="sm"
      className="w-full lg:w-auto"
    >
      <Heart
        className={cn("h-4 w-4 mr-2", isFollowing ? "fill-white" : "fill-none")}
      />
      {isFollowing ? "Unfollow" : "Follow"}
    </Button>
  );
};

export const ActionsSkeleton = () => {
  return <Skeleton className="h-10 w-full lg:w-24" />;
};
