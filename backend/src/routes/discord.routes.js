const express = require("express");
const { authMiddleware } = require("../middleware/authMiddleware");
const {
  getProfile,
  createServer,
  getServers,
  getServer,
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
} = require("../controller/discord_controller/discord.controller");

const router = express.Router();
router.use(authMiddleware);

router.get("/profile", getProfile);

router.post("/servers", createServer);
router.get("/servers", getServers);
router.get("/servers/:serverId", getServer);
router.patch("/servers/:serverId", updateServer);
router.delete("/servers/:serverId", deleteServer);
router.patch("/servers/:serverId/invite-code", updateInviteCode);
router.post("/servers/:serverId/leave", leaveServer);
router.post("/servers/invite", joinByInvite);

router.post("/servers/:serverId/channels", createChannel);
router.patch("/channels/:channelId", updateChannel);
router.delete("/channels/:channelId", deleteChannel);

router.get("/channels/:channelId/messages", getChannelMessages);
router.post("/channels/:channelId/messages", createChannelMessage);
router.patch("/channels/messages/:messageId", updateChannelMessage);
router.delete("/channels/messages/:messageId", updateChannelMessage);

router.patch("/members/:memberId", updateMember);

router.post("/conversations", getOrCreateConversation);

router.get("/direct-messages", getDirectMessages);
router.post("/direct-messages", createDirectMessage);
router.patch("/direct-messages/:directMessageId", updateDirectMessage);
router.delete("/direct-messages/:directMessageId", updateDirectMessage);

module.exports = router;
