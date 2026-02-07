/**
 * API client for the Node.js backend (ReelBoost + Discord).
 * Auth: send JWT in Authorization header. Set token via setBackendToken() after login.
 */

import type { Server } from "@/types";

const getBaseUrl = () => process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";
const DISCORD_PREFIX = "/api/discord";

let backendToken: string | null = null;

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

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  params?: Record<string, string>,
  tokenOverride?: string | null
): Promise<T> {
  const token = tokenOverride !== undefined ? tokenOverride : getBackendToken();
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
export async function getServers(token?: string | null) {
  return request("GET", DISCORD_PREFIX + "/servers", undefined, undefined, token);
}

export async function getServer(serverId: string, token?: string | null): Promise<Server | null> {
  return request<Server | null>("GET", DISCORD_PREFIX + "/servers/" + serverId, undefined, undefined, token);
}

/** Public: get server by invite code (no auth required) */
export async function getServerByInviteCode(inviteCode: string) {
  return request("GET", DISCORD_PREFIX + "/servers/invite/" + inviteCode, undefined, undefined, null);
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

export async function joinServerByInvite(inviteCode: string, token?: string | null) {
  return request("POST", DISCORD_PREFIX + "/servers/invite", { inviteCode }, undefined, token);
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
export async function getOrCreateConversation(memberOneId: string, memberTwoId: string) {
  return request("POST", DISCORD_PREFIX + "/conversations", { memberOneId, memberTwoId });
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
