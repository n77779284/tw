/**
 * API client for the Node.js backend (ReelBoost + Discord).
 * Auth: send JWT in Authorization header. Set token via setBackendToken() after login.
 */

import type { Server } from "@/types";
import type { ReelsResponse, ReelComment } from "@/types";

const getBaseUrl = () => process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const DISCORD_PREFIX = "/api/discord";

let backendToken: string | null = null;
let tokenFetchPromise: Promise<string | null> | null = null;

export function setBackendToken(token: string | null) {
  backendToken = token;
  if (typeof window !== "undefined") {
    if (token) window.localStorage.setItem("backend_token", token);
    else window.localStorage.removeItem("backend_token");
  }
}

export function getBackendToken(): string | null {
  if (backendToken) return backendToken;
  if (typeof window !== "undefined") {
    const t = window.localStorage.getItem("backend_token");
    if (t) backendToken = t;
    return t;
  }
  return null;
}

// Fetch token from cookie via API if not in localStorage (for client-side calls)
async function getBackendTokenAsync(): Promise<string | null> {
  const cached = getBackendToken();
  if (cached) return cached;
  
  // Only fetch from API in browser environment
  if (typeof window === "undefined") return null;
  
  // If there's already a fetch in progress, wait for it
  if (tokenFetchPromise) return tokenFetchPromise;
  
  // Start a new fetch
  tokenFetchPromise = (async () => {
    try {
      const res = await fetch("/api/auth/token");
      const data = await res.json();
      const token = data?.token ?? null;
      if (token) {
        setBackendToken(token);
        return token;
      }
      return null;
    } catch (e) {
      // Silently fail - token might not be available
      return null;
    } finally {
      tokenFetchPromise = null;
    }
  })();
  
  return tokenFetchPromise;
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  params?: Record<string, string>,
  tokenOverride?: string | null
): Promise<T> {
  // If tokenOverride is explicitly null, don't send auth header (for public endpoints)
  // Otherwise, try to get token from override, localStorage, or API
  let token: string | null = null;
  if (tokenOverride !== undefined) {
    token = tokenOverride;
  } else {
    // Try localStorage first (synchronous)
    token = getBackendToken();
    // If not found and we're in browser, try fetching from cookie via API
    if (!token && typeof window !== "undefined") {
      token = await getBackendTokenAsync();
    }
  }
  
  const url = new URL(getBaseUrl() + path);
  if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString(), {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || json.error || res.statusText);
  return json.data !== undefined ? json.data : json;
}

// Discord profile (linked to backend User via JWT). Pass token when calling from server (e.g. from cookie).
export async function getDiscordProfile(token?: string | null): Promise<{
  id: string;
  userId: string;
  name: string;
  imageUrl: string;
  email: string;
}> {
  return request("GET", DISCORD_PREFIX + "/profile", undefined, undefined, token);
}

// Servers. Pass token when calling from server.
export async function getServers(token?: string | null): Promise<Server[]> {
  return request<Server[]>("GET", DISCORD_PREFIX + "/servers", undefined, undefined, token);
}

export async function getServer(serverId: string, token?: string | null): Promise<Server | null> {
  return request<Server | null>("GET", DISCORD_PREFIX + "/servers/" + serverId, undefined, undefined, token);
}

/** Public: get server by invite code (no auth required) */
export async function getServerByInviteCode(inviteCode: string): Promise<Server | null> {
  return request<Server | null>(
    "GET",
    DISCORD_PREFIX + "/servers/invite/" + inviteCode,
    undefined,
    undefined,
    null
  );
}

/** Public: get featured (promotional) servers for opening page (no auth) */
export async function getFeaturedServers(): Promise<Server[]> {
  return request<Server[]>("GET", DISCORD_PREFIX + "/servers/featured/list", undefined, undefined, null);
}

export async function createServer(body: { name: string; imageUrl?: string }) {
  return request("POST", DISCORD_PREFIX + "/servers", body);
}

export async function updateServer(serverId: string, body: { name?: string; imageUrl?: string }) {
  return request("PATCH", DISCORD_PREFIX + "/servers/" + serverId, body);
}

export async function deleteServer(serverId: string) {
  return request("DELETE", DISCORD_PREFIX + "/servers/" + serverId);
}

export async function updateInviteCode(serverId: string) {
  return request("PATCH", DISCORD_PREFIX + "/servers/" + serverId + "/invite-code", {});
}

export async function leaveServer(serverId: string) {
  return request("POST", DISCORD_PREFIX + "/servers/" + serverId + "/leave", {});
}

export async function joinServerByInvite(
  inviteCode: string,
  token?: string | null
): Promise<Server | null> {
  return request<Server | null>(
    "POST",
    DISCORD_PREFIX + "/servers/invite",
    { inviteCode },
    undefined,
    token
  );
}

// Channels
export async function createChannel(serverId: string, body: { name: string; type?: string }) {
  return request("POST", DISCORD_PREFIX + "/servers/" + serverId + "/channels", body);
}

export async function updateChannel(channelId: string, body: { name?: string; type?: string }) {
  return request("PATCH", DISCORD_PREFIX + "/channels/" + channelId, body);
}

export async function deleteChannel(channelId: string) {
  return request("DELETE", DISCORD_PREFIX + "/channels/" + channelId);
}

// Channel messages (token optional for public read)
export async function getChannelMessages(channelId: string, params?: { limit?: number; cursor?: string }, token?: string | null) {
  const search = new URLSearchParams();
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.cursor) search.set("cursor", params.cursor);
  const q = search.toString();
  return request("GET", DISCORD_PREFIX + "/channels/" + channelId + "/messages" + (q ? "?" + q : ""), undefined, undefined, token);
}

export async function createChannelMessage(channelId: string, body: { content: string; fileUrl?: string }) {
  return request("POST", DISCORD_PREFIX + "/channels/" + channelId + "/messages", body);
}

// Members
export async function updateMember(memberId: string, body: { role: string }) {
  return request("PATCH", DISCORD_PREFIX + "/members/" + memberId, body);
}

// Conversations
export type ConversationMemberLite = {
  profileId: string;
  profile?: { name: string; imageUrl: string };
};

export type Conversation = {
  id: string;
  memberOne?: ConversationMemberLite;
  memberTwo?: ConversationMemberLite;
  // Some backends use capitalized keys
  MemberOne?: ConversationMemberLite;
  MemberTwo?: ConversationMemberLite;
};

export async function getOrCreateConversation(
  memberOneId: string,
  memberTwoId: string
): Promise<Conversation | null> {
  return request<Conversation | null>("POST", DISCORD_PREFIX + "/conversations", {
    memberOneId,
    memberTwoId,
  });
}

// Direct messages
export async function getDirectMessages(conversationId: string, params?: { limit?: number; cursor?: string }) {
  const search = new URLSearchParams({ conversationId });
  if (params?.limit) search.set("limit", String(params.limit));
  if (params?.cursor) search.set("cursor", params.cursor);
  return request("GET", DISCORD_PREFIX + "/direct-messages?" + search.toString());
}

export async function createDirectMessage(body: { conversationId: string; content: string; fileUrl?: string }) {
  return request("POST", DISCORD_PREFIX + "/direct-messages", body);
}

// Reels (ReelBoost social API)
/** Get reels feed. Uses auth endpoint if token present, otherwise no-auth. serverId = filter by Discord server (null = all). */
export async function getReels(page = 1, token?: string | null, serverId?: string | null): Promise<ReelsResponse> {
  const t = token !== undefined ? token : getBackendToken();
  const baseAuth = { social_type: "reel", page, pageSize: 10 };
  const baseNoAuth = { social_type: "reel", page, pageSize: 10, order: "random" };
  if (t) {
    return request<ReelsResponse>("POST", "/api/social/get-social", {
      ...baseAuth,
      ...(serverId ? { server_id: serverId } : {}),
    }, undefined, t);
  }
  return request<ReelsResponse>("POST", "/api/social/get-social-noauth", {
    ...baseNoAuth,
    ...(serverId ? { server_id: serverId } : {}),
  }, undefined, null);
}

/** Get presigned URL for S3 upload (image or video). Requires auth. */
export async function getPresignedUrl(body: {
  file_type?: string;
  mime_type?: string;
}, token?: string | null): Promise<{ presigned_url: string; file_url: string; key?: string; file_name?: string }> {
  const data = await request<{ presigned_url?: string; file_url?: string; key?: string; file_name?: string }>(
    "POST",
    "/api/social/get-presigned-url",
    { file_type: body.file_type ?? "video", mime_type: body.mime_type ?? "video/mp4" },
    undefined,
    token ?? getBackendToken()
  );
  const presigned_url = data?.presigned_url ?? (data as { presignedUrl?: string })?.presignedUrl;
  const file_url = data?.file_url ?? (data as { fileUrl?: string })?.fileUrl;
  if (typeof presigned_url !== "string" || !presigned_url || typeof file_url !== "string" || !file_url) {
    throw new Error("Сервер не вернул ссылку для загрузки. Проверьте настройки S3 (MEDIAFLOW=S3) на бэкенде.");
  }
  return { presigned_url, file_url, key: data?.key, file_name: data?.file_name };
}

/** Upload file to S3 using presigned URL. */
export async function uploadFileToPresignedUrl(
  presignedUrl: string,
  file: File
): Promise<void> {
  if (typeof presignedUrl !== "string" || !presignedUrl.startsWith("http")) {
    throw new Error("Некорректная ссылка для загрузки. Проверьте настройки S3 на бэкенде.");
  }
  const res = await fetch(presignedUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!res.ok) throw new Error(`Ошибка загрузки в хранилище: ${res.status}`);
}

/** Upload reel (S3 flow: thumbnail + video URLs). Requires auth. server_id = Discord server for the short. */
export async function uploadReel(body: {
  social_type: "reel";
  server_id: string;
  social_desc?: string;
  location?: string;
  music_id?: number | null;
  file_media_1: string;
  file_media_2: string;
}, token?: string | null): Promise<{ social_id: number }> {
  const t = token ?? getBackendToken();
  if (!t) throw new Error("Auth required");
  const url = getBaseUrl() + "/api/social/upload-social";
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${t}`,
    },
    body: JSON.stringify({
      social_type: "reel",
      server_id: body.server_id,
      social_desc: body.social_desc ?? "",
      location: body.location ?? "",
      music_id: body.music_id ?? null,
      file_media_1: body.file_media_1,
      file_media_2: body.file_media_2,
    }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || json.error || "Upload failed");
  if (json.status === false) throw new Error(json.message || "Upload failed");
  return json.data ?? { social_id: 0 };
}

/** Like or unlike a reel. Requires auth. user_id = reel owner (reel.User.user_id). */
export async function likeReel(
  socialId: number,
  userId: number,
  token?: string | null
): Promise<void> {
  await request(
    "POST",
    "/api/like/like-unlike",
    { social_id: socialId, user_id: userId, social_type: "reel" },
    undefined,
    token ?? getBackendToken()
  );
}

/** Save or unsave a reel. Requires auth. */
export async function saveReel(socialId: number, token?: string | null): Promise<void> {
  await request(
    "POST",
    "/api/save/save-unsave",
    { social_id: socialId },
    undefined,
    token ?? getBackendToken()
  );
}

/** Get comments for a reel. Requires auth. */
export async function getReelComments(
  socialId: number,
  page = 1,
  pageSize = 20,
  token?: string | null
): Promise<{ Records: ReelComment[]; Pagination: { total_records: number } }> {
  const data = await request<{
    Records?: ReelComment[];
    Pagination?: { total_records: number };
    pagination?: { total_records: number };
  }>(
    "POST",
    "/api/comment/show-comment",
    { social_id: socialId, page, pageSize, include: "User" },
    undefined,
    token ?? getBackendToken()
  );
  const pagination = data?.Pagination ?? data?.pagination;
  return {
    Records: data?.Records ?? [],
    Pagination: { total_records: pagination?.total_records ?? 0 },
  };
}

/** Add comment on a reel. Requires auth. user_id = reel owner. */
export async function addReelComment(
  socialId: number,
  comment: string,
  userId: number,
  token?: string | null
): Promise<void> {
  await request(
    "POST",
    "/api/comment/add-comment",
    { social_id: socialId, comment, user_id: userId, social_type: "reel" },
    undefined,
    token ?? getBackendToken()
  );
}

// ============================================
// Follow API
// ============================================

/** Follow or unfollow a user */
export async function followUnfollow(
  userId: number,
  token?: string | null
): Promise<void> {
  await request(
    "POST",
    "/api/follow/follow-unfollow",
    { user_id: userId },
    undefined,
    token ?? getBackendToken()
  );
}

// ============================================
// Twitch-style Streaming API
// ============================================

export interface TwitchStream {
  stream_id: number;
  title: string;
  thumbnail: string | null;
  ingress_id: string | null;
  server_url: string | null;
  stream_key: string | null;
  is_live: boolean;
  is_chat_enabled: boolean;
  is_chat_delayed: boolean;
  is_chat_followers_only: boolean;
  user_id: number;
  User?: StreamUser;
  createdAt: string;
  updatedAt: string;
}

export interface StreamUser {
  user_id: number;
  user_name: string;
  full_name: string;
  profile_pic: string;
  bio: string;
  profile_verification_status: boolean;
  followersCount?: number;
}

export interface StreamsResponse {
  Records: TwitchStream[];
  Pagination: {
    total_pages: number;
    total_records: number;
    current_page: number;
    records_per_page: number;
  };
}

export interface StreamPageData {
  stream: TwitchStream;
  user: StreamUser;
  isFollowing: boolean;
}

/** Get all streams (live first, then offline) */
export async function getAllStreams(
  page = 1,
  pageSize = 20,
  token?: string | null
): Promise<StreamsResponse> {
  return request<StreamsResponse>(
    "POST",
    "/api/twitch-stream/streams",
    { page, pageSize },
    undefined,
    token ?? null
  );
}

/** Get only live streams */
export async function getLiveStreams(
  page = 1,
  pageSize = 20,
  token?: string | null
): Promise<StreamsResponse> {
  return request<StreamsResponse>(
    "POST",
    "/api/twitch-stream/live",
    { page, pageSize },
    undefined,
    token ?? null
  );
}

/** Get stream by username (for stream viewing page) */
export async function getStreamByUsername(
  username: string,
  token?: string | null
): Promise<StreamPageData> {
  return request<StreamPageData>(
    "GET",
    `/api/twitch-stream/stream/${username}`,
    undefined,
    undefined,
    token ?? null
  );
}

/** Get current user's stream settings */
export async function getMyStream(token?: string | null): Promise<{ stream: TwitchStream }> {
  return request<{ stream: TwitchStream }>(
    "GET",
    "/api/twitch-stream/my-stream",
    undefined,
    undefined,
    token ?? getBackendToken()
  );
}

/** Update stream settings */
export async function updateMyStream(
  data: {
    title?: string;
    thumbnail?: string;
    is_chat_enabled?: boolean;
    is_chat_delayed?: boolean;
    is_chat_followers_only?: boolean;
  },
  token?: string | null
): Promise<{ stream: TwitchStream }> {
  return request<{ stream: TwitchStream }>(
    "PUT",
    "/api/twitch-stream/my-stream",
    data,
    undefined,
    token ?? getBackendToken()
  );
}

/** Create ingress connection (RTMP or WHIP) */
export async function createIngress(
  ingressType: "RTMP" | "WHIP" = "RTMP",
  token?: string | null
): Promise<{ ingress_id: string; server_url: string; stream_key: string }> {
  return request<{ ingress_id: string; server_url: string; stream_key: string }>(
    "POST",
    "/api/twitch-stream/ingress",
    { ingress_type: ingressType },
    undefined,
    token ?? getBackendToken()
  );
}

/** Create viewer token for watching a stream */
export async function createViewerToken(
  hostUserId: number,
  token?: string | null
): Promise<{ token: string }> {
  return request<{ token: string }>(
    "POST",
    "/api/twitch-stream/viewer-token",
    { host_user_id: hostUserId },
    undefined,
    token ?? null
  );
}

/** Block/kick user from stream */
export async function blockFromStream(
  participantId: string,
  token?: string | null
): Promise<void> {
  await request(
    "POST",
    "/api/twitch-stream/block-from-stream",
    { participant_id: participantId },
    undefined,
    token ?? getBackendToken()
  );
}
