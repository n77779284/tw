const db = require("../../../models");
const { Op } = require("sequelize");

async function getOrCreateProfile(userId, { name = "", imageUrl = "", email = "" } = {}) {
  const displayName = (name && String(name).trim()) || "User";
  let profile = await db.Discord_profile.findOne({ where: { user_id: userId } });
  if (profile) {
    if (displayName !== "User" && profile.name !== displayName) {
      await profile.update({ name: displayName });
    }
    return profile;
  }
  profile = await db.Discord_profile.create({
    user_id: userId,
    name: displayName,
    imageUrl: imageUrl || "",
    email: email || "",
  });
  return profile;
}

async function createServer(profileId, { name, imageUrl, bannerUrl }) {
  const inviteCode = require("crypto").randomUUID().replace(/-/g, "").slice(0, 8);
  const server = await db.Discord_server.create({
    name,
    imageUrl: imageUrl || "",
    bannerUrl: bannerUrl || "",
    invite_code: inviteCode,
    profile_id: profileId,
  });
  const generalChannel = await db.Discord_channel.create({
    name: "general",
    type: "TEXT",
    profile_id: profileId,
    server_id: server.id,
  });
  const member = await db.Discord_member.create({
    role: "ADMIN",
    profile_id: profileId,
    server_id: server.id,
  });
  return db.Discord_server.findByPk(server.id, {
    include: [
      { model: db.Discord_channel, as: "Discord_channels" },
      { model: db.Discord_member, as: "Discord_members", include: [{ model: db.Discord_profile, as: "Discord_profile" }] },
    ],
  });
}

async function getServersByProfileId(profileId) {
  return db.Discord_server.findAll({
    where: { profile_id: profileId },
    include: [
      { model: db.Discord_channel, as: "Discord_channels" },
      { model: db.Discord_member, as: "Discord_members", include: [{ model: db.Discord_profile, as: "Discord_profile" }] },
    ],
  });
}

/** Servers where the user is a member (for reel upload, sidebar, etc.) */
async function getServersWhereMember(profileId) {
  const members = await db.Discord_member.findAll({
    where: { profile_id: profileId },
    attributes: ["server_id"],
  });
  const serverIds = [...new Set(members.map((m) => m.server_id).filter(Boolean))];
  if (serverIds.length === 0) return [];
  return db.Discord_server.findAll({
    where: { id: serverIds },
    include: [
      { model: db.Discord_channel, as: "Discord_channels" },
      { model: db.Discord_member, as: "Discord_members", include: [{ model: db.Discord_profile, as: "Discord_profile" }] },
    ],
  });
}

async function getServerById(serverId, profileId) {
  const server = await db.Discord_server.findByPk(serverId, {
    include: [
      { model: db.Discord_channel, as: "Discord_channels" },
      { model: db.Discord_member, as: "Discord_members", include: [{ model: db.Discord_profile, as: "Discord_profile" }] },
    ],
  });
  if (!server) return null;
  const member = await db.Discord_member.findOne({ where: { server_id: serverId, profile_id: profileId } });
  if (!member) return null;
  return server;
}

/** Public read: server with channels and members, no membership check (for guests viewing) */
async function getServerByIdPublic(serverId) {
  return db.Discord_server.findByPk(serverId, {
    include: [
      { model: db.Discord_channel, as: "Discord_channels" },
      { model: db.Discord_member, as: "Discord_members", include: [{ model: db.Discord_profile, as: "Discord_profile" }] },
    ],
  });
}

/** Public: get server by invite code (for "view server" without joining) */
async function getServerByInviteCode(inviteCode) {
  const server = await db.Discord_server.findOne({
    where: { invite_code: inviteCode },
    include: [
      { model: db.Discord_channel, as: "Discord_channels" },
      { model: db.Discord_member, as: "Discord_members", include: [{ model: db.Discord_profile, as: "Discord_profile" }] },
    ],
  });
  return server;
}

async function updateServer(serverId, profileId, data) {
  const server = await db.Discord_server.findOne({ where: { id: serverId, profile_id: profileId } });
  if (!server) return null;
  await server.update(data);
  return server;
}

async function deleteServer(serverId, profileId) {
  const server = await db.Discord_server.findOne({ where: { id: serverId, profile_id: profileId } });
  if (!server) return null;
  await server.destroy();
  return true;
}

async function updateInviteCode(serverId, profileId) {
  const server = await db.Discord_server.findOne({ where: { id: serverId, profile_id: profileId } });
  if (!server) return null;
  const newCode = require("crypto").randomUUID().replace(/-/g, "").slice(0, 8);
  await server.update({ invite_code: newCode });
  return server;
}

async function joinServerByInviteCode(inviteCode, profileId) {
  const server = await db.Discord_server.findOne({ where: { invite_code: inviteCode } });
  if (!server) return null;
  let member = await db.Discord_member.findOne({ where: { server_id: server.id, profile_id: profileId } });
  if (member) return server;
  await db.Discord_member.create({ role: "GUEST", profile_id: profileId, server_id: server.id });
  return db.Discord_server.findByPk(server.id, {
    include: [
      { model: db.Discord_channel, as: "Discord_channels" },
      { model: db.Discord_member, as: "Discord_members", include: [{ model: db.Discord_profile, as: "Discord_profile" }] },
    ],
  });
}

async function leaveServer(serverId, profileId) {
  const member = await db.Discord_member.findOne({ where: { server_id: serverId, profile_id: profileId } });
  if (!member) return null;
  await member.destroy();
  return true;
}

async function createChannel(serverId, profileId, { name, type = "TEXT", imageUrl, bannerUrl }) {
  const server = await db.Discord_server.findByPk(serverId);
  if (!server) return null;
  const member = await db.Discord_member.findOne({ where: { server_id: serverId, profile_id: profileId } });
  if (!member) return null;
  return db.Discord_channel.create({
    name,
    type,
    profile_id: profileId,
    server_id: serverId,
    image_url: imageUrl || "",
    banner_url: bannerUrl || "",
  });
}

async function updateChannel(channelId, profileId, data) {
  const ch = await db.Discord_channel.findOne({ where: { id: channelId, profile_id: profileId } });
  if (!ch) return null;
  const payload = { ...data };
  if (payload.imageUrl !== undefined) payload.image_url = payload.imageUrl;
  if (payload.bannerUrl !== undefined) payload.banner_url = payload.bannerUrl;
  delete payload.imageUrl;
  delete payload.bannerUrl;
  await ch.update(payload);
  return ch;
}

async function deleteChannel(channelId, profileId) {
  const ch = await db.Discord_channel.findOne({ where: { id: channelId, profile_id: profileId } });
  if (!ch) return null;
  await ch.destroy();
  return true;
}

async function getChannelMessages(channelId, limit = 50, cursor) {
  const where = { channel_id: channelId };
  if (cursor) where.id = { [Op.lt]: cursor };
  return db.Discord_channel_message.findAll({
    where,
    limit: limit + 1,
    order: [["created_at", "DESC"]],
    include: [{ model: db.Discord_member, as: "Discord_member", include: [{ model: db.Discord_profile, as: "Discord_profile" }] }],
  });
}

async function createChannelMessage(channelId, memberId, { content, fileUrl }) {
  return db.Discord_channel_message.create({
    channel_id: channelId,
    member_id: memberId,
    content: content || "",
    file_url: fileUrl || null,
  });
}

async function updateChannelMessage(messageId, profileId, data) {
  const msg = await db.Discord_channel_message.findByPk(messageId);
  if (!msg) return null;
  const isOwner = await db.Discord_member.findOne({
    where: { id: msg.member_id, profile_id: profileId },
  });
  if (isOwner) {
    await msg.update(data);
    return msg;
  }
  const channel = await db.Discord_channel.findByPk(msg.channel_id);
  const mod = await db.Discord_member.findOne({
    where: { profile_id: profileId, server_id: channel?.server_id, role: { [Op.in]: ["ADMIN", "MODERATOR"] } },
  });
  if (mod && data.deleted) {
    await msg.update(data);
    return msg;
  }
  return null;
}

async function updateMemberRole(memberId, profileId, role) {
  const member = await db.Discord_member.findByPk(memberId, { include: [{ model: db.Discord_server, as: "Discord_server" }] });
  if (!member || member.Discord_server.profile_id !== profileId) return null;
  await member.update({ role });
  return member;
}

async function getOrCreateConversation(memberOneId, memberTwoId) {
  let conv = await db.Discord_conversation.findOne({
    where: {
      [Op.or]: [
        { member_one_id: memberOneId, member_two_id: memberTwoId },
        { member_one_id: memberTwoId, member_two_id: memberOneId },
      ],
    },
  });
  if (conv) return conv;
  conv = await db.Discord_conversation.create({
    member_one_id: memberOneId,
    member_two_id: memberTwoId,
  });
  return conv;
}

async function getDirectMessages(conversationId, limit = 50, cursor) {
  const where = { conversation_id: conversationId };
  if (cursor) where.id = { [Op.lt]: cursor };
  return db.Discord_direct_message.findAll({
    where,
    limit: limit + 1,
    order: [["created_at", "DESC"]],
    include: [{ model: db.Discord_member, as: "Discord_member", include: [{ model: db.Discord_profile, as: "Discord_profile" }] }],
  });
}

async function createDirectMessage(conversationId, memberId, { content, fileUrl }) {
  return db.Discord_direct_message.create({
    conversation_id: conversationId,
    member_id: memberId,
    content: content || "",
    file_url: fileUrl || null,
  });
}

async function updateDirectMessage(messageId, profileId, data) {
  const msg = await db.Discord_direct_message.findByPk(messageId);
  if (!msg) return null;
  const isOwner = await db.Discord_member.findOne({
    where: { id: msg.member_id, profile_id: profileId },
  });
  if (!isOwner) return null;
  await msg.update(data);
  return msg;
}

/** Public: get featured (promotional) servers for opening page, no auth */
async function getFeaturedServers() {
  try {
    // Check if model exists
    if (!db.Featured_server) {
      console.warn("Featured_server model not found, returning empty array");
      return [];
    }

    const list = await db.Featured_server.findAll({
      order: [["sort_order", "ASC"]],
      include: [{ 
        model: db.Discord_server,
        required: true
      }],
    });
    
    // Extract Discord_server from each Featured_server record
    const servers = list.map((f) => f.Discord_server).filter(Boolean);
    return servers;
  } catch (error) {
    console.error("Error in getFeaturedServers:", error.message);
    console.error("Error details:", {
      name: error.name,
      message: error.message,
      original: error.original?.message
    });
    // Return empty array if table doesn't exist or query fails
    return [];
  }
}

/** Admin: all Discord servers (for dropdown) */
async function getAllServersForAdmin() {
  return db.Discord_server.findAll({
    order: [["name", "ASC"]],
    attributes: ["id", "name", "imageUrl", "invite_code"],
  });
}

/** Admin: add server to featured */
async function addFeaturedServer(serverId) {
  const server = await db.Discord_server.findByPk(serverId);
  if (!server) return null;
  const max = await db.Featured_server.max("sort_order");
  await db.Featured_server.create({
    server_id: serverId,
    sort_order: (max || 0) + 1,
  });
  return server;
}

/** Admin: remove server from featured */
async function removeFeaturedServer(serverId) {
  const row = await db.Featured_server.findOne({ where: { server_id: serverId } });
  if (!row) return false;
  await row.destroy();
  return true;
}

function toCamel(o) {
  if (!o || typeof o !== "object") return o;
  const r = {};
  for (const k of Object.keys(o)) {
    const v = o[k];
    const key = k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
    r[key] = Array.isArray(v) ? v.map(toCamel) : toCamel(v);
  }
  return r;
}

function toJSON(model) {
  if (!model) return null;
  const d = model.toJSON ? model.toJSON() : model;
  const map = (obj) => {
    if (!obj) return obj;
    const o = { ...obj };
    if (o.profile_id && o.Discord_profile) o.profile = toJSON(o.Discord_profile);
    if (o.Discord_profile) delete o.Discord_profile;
    if (o.server_id && o.Discord_server) o.server = toJSON(o.Discord_server);
    if (o.Discord_server) delete o.Discord_server;
    if (o.channel_id && o.Discord_channel) o.channel = toJSON(o.Discord_channel);
    if (o.Discord_channel) delete o.Discord_channel;
    if (o.member_id && o.Discord_member) o.member = toJSON(o.Discord_member);
    if (o.Discord_member) delete o.Discord_member;
    if (o.conversation_id && o.Discord_conversation) o.conversation = toJSON(o.Discord_conversation);
    if (o.Discord_conversation) delete o.Discord_conversation;
    if (o.MemberOne) { o.memberOne = toJSON(o.MemberOne); delete o.MemberOne; }
    if (o.MemberTwo) { o.memberTwo = toJSON(o.MemberTwo); delete o.MemberTwo; }
    if (Array.isArray(o.Discord_channels)) o.channels = o.Discord_channels.map(map);
    if (Array.isArray(o.Discord_members)) o.members = o.Discord_members.map(map);
    delete o.Discord_channels;
    delete o.Discord_members;
    return toCamel(o);
  };
  return map(d);
}

module.exports = {
  getOrCreateProfile,
  createServer,
  getServersByProfileId,
  getServersWhereMember,
  getServerById,
  getServerByIdPublic,
  getServerByInviteCode,
  getFeaturedServers,
  getAllServersForAdmin,
  addFeaturedServer,
  removeFeaturedServer,
  updateServer,
  deleteServer,
  updateInviteCode,
  joinServerByInviteCode,
  leaveServer,
  createChannel,
  updateChannel,
  deleteChannel,
  getChannelMessages,
  createChannelMessage,
  updateChannelMessage,
  updateMemberRole,
  getOrCreateConversation,
  getDirectMessages,
  createDirectMessage,
  updateDirectMessage,
  toJSON,
};
