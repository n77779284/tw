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
}

export interface Server {
  id: string;
  name: string;
  imageUrl: string;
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
