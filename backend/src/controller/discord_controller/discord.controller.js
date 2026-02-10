const discordService = require("../../service/repository/Discord.service");
const { generalResponse } = require("../../helper/response.helper");
const db = require("../../../models");

function getDisplayName(user) {
  const fromUserName = (user.user_name && String(user.user_name).trim()) || "";
  const fromFull = (user.full_name && String(user.full_name).trim()) || "";
  const fromFirstLast = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  return fromUserName || fromFull || fromFirstLast || "User";
}

async function getProfile(req, res) {
  try {
    const userId = req.userData.user_id;
    const user = req.userData;
    const displayName = getDisplayName(user);
    const profile = await discordService.getOrCreateProfile(userId, {
      name: displayName,
      imageUrl: user.profile_pic || "",
      email: user.email || "",
    });
    const data = discordService.toJSON(profile);
    return generalResponse(res, { ...data, id: profile.id, userId: String(userId) }, "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function createServer(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const server = await discordService.createServer(profile.id, req.body);
    const data = discordService.toJSON(server);
    return generalResponse(res, data, "", true, false, 201);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function getServers(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const servers = await discordService.getServersByProfileId(profile.id);
    const data = servers.map((s) => discordService.toJSON(s));
    return generalResponse(res, data, "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function getServer(req, res) {
  try {
    if (!req.userData) {
      const server = await discordService.getServerByIdPublic(req.params.serverId);
      if (!server) return generalResponse(res, null, "Not found", false, true, 404);
      return generalResponse(res, discordService.toJSON(server), "", true, false, 200);
    }
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const server = await discordService.getServerById(req.params.serverId, profile.id);
    if (!server) {
      const serverPublic = await discordService.getServerByIdPublic(req.params.serverId);
      if (serverPublic) return generalResponse(res, discordService.toJSON(serverPublic), "", true, false, 200);
      return generalResponse(res, null, "Not found", false, true, 404);
    }
    return generalResponse(res, discordService.toJSON(server), "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function updateServer(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const server = await discordService.updateServer(req.params.serverId, profile.id, req.body);
    if (!server) return generalResponse(res, null, "Not found", false, true, 404);
    return generalResponse(res, discordService.toJSON(server), "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function deleteServer(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const ok = await discordService.deleteServer(req.params.serverId, profile.id);
    if (!ok) return generalResponse(res, null, "Not found", false, true, 404);
    return generalResponse(res, {}, "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function updateInviteCode(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const server = await discordService.updateInviteCode(req.params.serverId, profile.id);
    if (!server) return generalResponse(res, null, "Not found", false, true, 404);
    return generalResponse(res, discordService.toJSON(server), "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function leaveServer(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const ok = await discordService.leaveServer(req.params.serverId, profile.id);
    if (!ok) return generalResponse(res, null, "Not found", false, true, 404);
    return generalResponse(res, {}, "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function joinByInvite(req, res) {
  try {
    const { inviteCode } = req.body;
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const server = await discordService.joinServerByInviteCode(inviteCode, profile.id);
    if (!server) return generalResponse(res, null, "Invalid invite", false, true, 404);
    return generalResponse(res, discordService.toJSON(server), "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

/** Public: get server by invite code (for viewing without joining) */
async function getServerByInvite(req, res) {
  try {
    const server = await discordService.getServerByInviteCode(req.params.inviteCode);
    if (!server) return generalResponse(res, null, "Invalid invite", false, true, 404);
    return generalResponse(res, discordService.toJSON(server), "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

/** Public: get featured (promotional) servers for opening page, no auth */
async function getFeaturedServers(req, res) {
  try {
    const servers = await discordService.getFeaturedServers();
    const data = servers.map((s) => discordService.toJSON(s));
    return generalResponse(res, data, "", true, false, 200);
  } catch (e) {
    console.error("getFeaturedServers error:", e.message);
    console.error("Stack:", e.stack);
    // Return empty array instead of error if no featured servers exist
    return generalResponse(res, [], "", true, false, 200);
  }
}

// Channels
async function createChannel(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const channel = await discordService.createChannel(req.params.serverId, profile.id, req.body);
    if (!channel) return generalResponse(res, null, "Not found", false, true, 404);
    return generalResponse(res, discordService.toJSON(channel), "", true, false, 201);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function updateChannel(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const channel = await discordService.updateChannel(req.params.channelId, profile.id, req.body);
    if (!channel) return generalResponse(res, null, "Not found", false, true, 404);
    return generalResponse(res, discordService.toJSON(channel), "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function deleteChannel(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const ok = await discordService.deleteChannel(req.params.channelId, profile.id);
    if (!ok) return generalResponse(res, null, "Not found", false, true, 404);
    return generalResponse(res, {}, "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

// Channel messages (allowed without auth for public read)
async function getChannelMessages(req, res) {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const cursor = req.query.cursor || null;
    const messages = await discordService.getChannelMessages(req.params.channelId, limit, cursor);
    const nextCursor = messages.length > limit ? messages[limit - 1].id : null;
    const data = messages.slice(0, limit).map((m) => discordService.toJSON(m));
    return generalResponse(res, { items: data, nextCursor }, "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function updateChannelMessage(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const channel = await db.Discord_channel.findByPk(
      (await db.Discord_channel_message.findByPk(req.params.messageId))?.channel_id
    );
    if (!channel) return generalResponse(res, null, "Not found", false, true, 404);
    const member = await db.Discord_member.findOne({
      where: { profile_id: profile.id, server_id: channel.server_id },
    });
    if (!member) return generalResponse(res, null, "Forbidden", false, true, 403);
    const payload = req.method === "DELETE"
      ? { content: "This message has been deleted", deleted: true, file_url: null }
      : { content: req.body.content };
    const msg = await discordService.updateChannelMessage(req.params.messageId, profile.id, payload);
    if (!msg) return generalResponse(res, null, "Not found", false, true, 404);
    const full = await db.Discord_channel_message.findByPk(msg.id, {
      include: [{ model: db.Discord_member, as: "Discord_member", include: [{ model: db.Discord_profile, as: "Discord_profile" }] }],
    });
    return generalResponse(res, discordService.toJSON(full), "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function createChannelMessage(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const channel = await db.Discord_channel.findByPk(req.params.channelId);
    if (!channel) return generalResponse(res, null, "Channel not found", false, true, 404);
    const member = await db.Discord_member.findOne({
      where: { profile_id: profile.id, server_id: channel.server_id },
    });
    if (!member) return generalResponse(res, null, "Not a member", false, true, 403);
    const msg = await discordService.createChannelMessage(req.params.channelId, member.id, req.body);
    const full = await db.Discord_channel_message.findByPk(msg.id, {
      include: [{ model: db.Discord_member, as: "Discord_member", include: [{ model: db.Discord_profile, as: "Discord_profile" }] }],
    });
    return generalResponse(res, discordService.toJSON(full), "", true, false, 201);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

// Members
async function updateMember(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const member = await discordService.updateMemberRole(req.params.memberId, profile.id, req.body.role);
    if (!member) return generalResponse(res, null, "Not found", false, true, 404);
    return generalResponse(res, discordService.toJSON(member), "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

// Direct messages
async function getDirectMessages(req, res) {
  try {
    const { conversationId } = req.query;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const cursor = req.query.cursor || null;
    const messages = await discordService.getDirectMessages(conversationId, limit, cursor);
    const nextCursor = messages.length > limit ? messages[limit - 1].id : null;
    const data = messages.slice(0, limit).map((m) => discordService.toJSON(m));
    return generalResponse(res, { items: data, nextCursor }, "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function getOrCreateConversation(req, res) {
  try {
    const { memberOneId, memberTwoId } = req.body;
    const conv = await discordService.getOrCreateConversation(memberOneId, memberTwoId);
    const full = await db.Discord_conversation.findByPk(conv.id, {
      include: [
        { model: db.Discord_member, as: "MemberOne", include: [{ model: db.Discord_profile, as: "Discord_profile" }] },
        { model: db.Discord_member, as: "MemberTwo", include: [{ model: db.Discord_profile, as: "Discord_profile" }] },
      ],
    });
    return generalResponse(res, discordService.toJSON(full), "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function updateDirectMessage(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const payload = req.method === "DELETE"
      ? { content: "This message has been deleted", deleted: true, file_url: null }
      : { content: req.body.content };
    const msg = await discordService.updateDirectMessage(req.params.directMessageId, profile.id, payload);
    if (!msg) return generalResponse(res, null, "Not found or forbidden", false, true, 404);
    const full = await db.Discord_direct_message.findByPk(msg.id, {
      include: [{ model: db.Discord_member, as: "Discord_member", include: [{ model: db.Discord_profile, as: "Discord_profile" }] }],
    });
    return generalResponse(res, discordService.toJSON(full), "", true, false, 200);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

async function createDirectMessage(req, res) {
  try {
    const profile = await discordService.getOrCreateProfile(req.userData.user_id, req.userData);
    const { conversationId, content, fileUrl } = req.body;
    const conv = await db.Discord_conversation.findByPk(conversationId);
    if (!conv) return generalResponse(res, null, "Conversation not found", false, true, 404);
    const one = await db.Discord_member.findByPk(conv.member_one_id);
    const two = await db.Discord_member.findByPk(conv.member_two_id);
    const myMember = [one, two].find((m) => m && m.profile_id === profile.id);
    if (!myMember) return generalResponse(res, null, "Not in conversation", false, true, 403);
    const msg = await discordService.createDirectMessage(conversationId, myMember.id, { content, fileUrl });
    const full = await db.Discord_direct_message.findByPk(msg.id, {
      include: [{ model: db.Discord_member, as: "Discord_member", include: [{ model: db.Discord_profile, as: "Discord_profile" }] }],
    });
    return generalResponse(res, discordService.toJSON(full), "", true, false, 201);
  } catch (e) {
    console.error(e);
    return generalResponse(res, null, e.message || "Error", false, true, 500);
  }
}

module.exports = {
  getProfile,
  createServer,
  getServers,
  getServer,
  getServerByInvite,
  getFeaturedServers,
  updateServer,
  deleteServer,
  updateInviteCode,
  leaveServer,
  joinByInvite,
  createChannel,
  updateChannel,
  deleteChannel,
  getChannelMessages,
  createChannelMessage,
  updateChannelMessage,
  updateMember,
  getOrCreateConversation,
  getDirectMessages,
  createDirectMessage,
  updateDirectMessage,
};
