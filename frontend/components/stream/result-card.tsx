import Link from "next/link";

import { Thumbnail, ThumbnailSkeleton } from "./thumbnail";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar, UserAvatarSkeleton } from "./user-avatar";
import type { TwitchStream, StreamUser } from "@/lib/backend-api";

/** API may return nested User or flat (user fields on stream object) */
interface ResultCardProps {
  data: TwitchStream & { User?: StreamUser } & Partial<StreamUser>;
}

function getStreamUser(data: ResultCardProps["data"]): StreamUser | null {
  if (data.User) return data.User;
  const { user_id, user_name, full_name, profile_pic } = data;
  if (user_id != null && user_name != null) {
    return {
      user_id,
      user_name: String(user_name),
      full_name: (data.full_name ?? user_name) as string,
      profile_pic: (profile_pic ?? "") as string,
      bio: (data.bio ?? "") as string,
      profile_verification_status: (data.profile_verification_status ?? false) as boolean,
    };
  }
  return null;
}

export const ResultCard = ({ data }: ResultCardProps) => {
  const user = getStreamUser(data);

  if (!user) return null;

  return (
    <Link href={`/stream/${user.user_name}`}>
      <div className="h-full w-full space-y-4">
        <Thumbnail
          src={data.thumbnail}
          fallback={user.profile_pic}
          isLive={data.is_live}
          username={user.user_name}
        />
        <div className="flex gap-x-3">
          <UserAvatar
            username={user.user_name}
            imageUrl={user.profile_pic}
            isLive={data.is_live}
          />
          <div className="flex flex-col text-sm overflow-hidden">
            <p className="truncate font-semibold hover:text-blue-500">
              {data.title}
            </p>
            <p className="text-muted-foreground">{user.user_name}</p>
          </div>
        </div>
      </div>
    </Link>
  );
};

export const ResultCardSkeleton = () => {
  return (
    <div className="h-full w-full space-y-4">
      <ThumbnailSkeleton />
      <div className="flex gap-x-3">
        <UserAvatarSkeleton />
        <div className="flex flex-col gap-y-1">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    </div>
  );
};
