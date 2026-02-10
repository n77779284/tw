import { Server as NextServer, Socket } from "net";
import { NextApiResponse } from "next";
import { Server as SocketIOServer } from "socket.io";

export type ChannelType = "TEXT" | "AUDIO" | "VIDEO";
export type MemberRole = "ADMIN" | "MODERATOR" | "GUEST";

export interface Profile {
  id: string;
  userId: string;
  name: string;
  imageUrl: string;
  email: string;
}

export interface Member {
  id: string;
  role: MemberRole;
  profileId: string;
  serverId: string;
  profile?: Profile;
}

export interface Channel {
  id: string;
  name: string;
  type: ChannelType;
  profileId: string;
  serverId: string;
  imageUrl?: string;
  bannerUrl?: string;
}

export interface Server {
  id: string;
  name: string;
  imageUrl: string;
  bannerUrl?: string;
  inviteCode: string;
  profileId: string;
  channels?: Channel[];
  members?: (Member & { profile?: Profile })[];
}

export interface Message {
  id: string;
  content: string;
  fileUrl?: string | null;
  memberId: string;
  channelId: string;
  member?: Member & { profile?: Profile };
  createdAt?: string;
}

export type ServerWithMembersWithProfile = Server & {
  members: (Member & { profile?: Profile })[];
};

export type NextApiResponseServerIo = NextApiResponse & {
  socket: Socket & {
    server: NextServer & {
      io: SocketIOServer;
    };
  };
};

// Reels (ReelBoost-style, from backend /api/social)
export interface ReelMedia {
  social_id: number;
  media_location: string;
  media_id: number;
  is_original?: boolean;
}

export interface ReelUser {
  user_name: string;
  profile_pic: string;
  user_id: number;
  full_name?: string;
  first_name?: string;
  last_name?: string;
}

export interface ReelMusic {
  music_id: number;
  music_title: string;
  music_thumbnail: string;
  music_url?: string;
  total_use?: number;
}

export interface ReelRecord {
  social_id: number;
  social_desc: string;
  social_type: string;
  total_views: number;
  total_likes: number;
  total_saves: number;
  total_shares: number;
  total_comments: number;
  user_id: number;
  location?: string;
  createdAt: string;
  Media: ReelMedia[];
  Music?: ReelMusic | null;
  User: ReelUser;
  isLiked: boolean;
  isSaved: boolean;
  isFollowing?: boolean;
}

export interface ReelsPagination {
  total_pages: number;
  total_records: number;
  current_page: number;
  records_per_page: number;
}

export interface ReelsResponse {
  Records: ReelRecord[];
  Pagination: ReelsPagination;
}

export interface ReelComment {
  comment_id: number;
  social_id: number;
  comment: string;
  comment_by: number;
  commenter?: { user_name: string; profile_pic?: string; user_id: number };
  createdAt?: string;
  isLiked?: number;
}
