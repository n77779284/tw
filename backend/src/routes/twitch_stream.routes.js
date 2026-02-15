const express = require("express");
const {
  authMiddleware,
  optionalAuthMiddleware,
} = require("../middleware/authMiddleware");
const { uploadStreamThumbnail } = require("../middleware/upload");

const twitchStreamController = require("../controller/Twitch_stream_controller/Twitch_stream.controller");

const router = express.Router();

// Public routes (no auth required)

// Get all streams (with optional auth for following status)
router.post("/streams", optionalAuthMiddleware, twitchStreamController.getAllStreamsList);

// Get live streams only
router.post("/live", optionalAuthMiddleware, twitchStreamController.getLiveStreamsList);

// Get stream by username (for viewing page)
router.get(
  "/stream/:username",
  optionalAuthMiddleware,
  twitchStreamController.getStreamByUsernamePage
);

// Create viewer token (optional auth - guests can watch too)
router.post(
  "/viewer-token",
  optionalAuthMiddleware,
  twitchStreamController.createViewerToken
);

// LiveKit webhook (no auth, validated by LiveKit signature)
router.post("/webhook/livekit", twitchStreamController.livekitWebhook);

// Test webhook (no LiveKit signature, for local dev)
router.post("/webhook/test", twitchStreamController.livekitWebhookTest);

// Upload stream thumbnail (current/last frame) — no auth so any viewer can update preview
router.post(
  "/stream/:username/thumbnail",
  uploadStreamThumbnail,
  twitchStreamController.uploadStreamThumbnailPage
);

// Protected routes (auth required)
router.use(authMiddleware);

// Get current user's stream settings
router.get("/my-stream", twitchStreamController.getMyStream);

// Update stream settings (title, thumbnail, chat settings)
router.put("/my-stream", twitchStreamController.updateMyStream);

// Create ingress (RTMP/WHIP connection)
router.post("/ingress", twitchStreamController.createIngress);

// Block/kick user from stream
router.post("/block-from-stream", twitchStreamController.blockFromStream);

module.exports = router;
